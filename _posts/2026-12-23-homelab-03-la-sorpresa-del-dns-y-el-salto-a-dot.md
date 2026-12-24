---
layout: post
title: "HomeLab #03 · La sorpresa del DNS: de Pi-hole a DNS over TLS"
description: "Una prueba con dig revela un comportamiento inesperado del DNS por UDP. Rediseño la resolución con Unbound, Quad9, TLS y DNSSEC."
date: 2026-12-23
categories: [HomeLab]
tags: [dns, pi-hole, unbound, quad9, dnssec, dot, seguridad, redes, homelab]
published: false
---

Ya tenía dos Pi-hole operativos. Mi siguiente objetivo era convertirlos en servidores con Unbound para controlar mejor la resolución de nombres. Lo que parecía una instalación más se convirtió en una pequeña investigación de redes.

Y precisamente por eso me gusta construir un HomeLab: los esquemas de los libros explican cómo debería funcionar una red; las pruebas ayudan a descubrir cómo funciona la que tenemos delante.

## 1. Algo no cuadraba en las respuestas DNS

Antes de instalar Unbound probé el acceso directo a un servidor raíz del DNS, usando su IPv4 conocida:

```bash
dig @198.41.0.4 . NS +norecurse +time=3
dig @198.41.0.4 . NS +norecurse +tcp +time=3
```

La primera consulta, por UDP, devolvió los nombres esperados de los servidores raíz, pero incluía la bandera `ra` (recursión disponible) y no `aa` (respuesta autoritativa). La segunda, por TCP, sí mostró `aa`.

Me interesaba averiguar quién estaba respondiendo. Probé una consulta CHAOS:

```bash
dig @192.168.0.1 version.bind CH TXT +short
dig @198.41.0.4 version.bind CH TXT +short
dig @198.41.0.4 version.bind CH TXT +tcp +short
```

| Prueba | Respuesta observada |
| --- | --- |
| Router, UDP | dnsmasq-2.78 |
| IP del servidor raíz, UDP | dnsmasq-2.78 |
| IP del servidor raíz, TCP | ATLAS |
| Servidor raíz, consulta NS por UDP | qr ra |
| Servidor raíz, consulta NS por TCP | qr aa |

![Consulta CHAOS al servidor raíz por UDP que devuelve dnsmasq-2.78](/assets/img/blog/homelab-03/01-respuesta-udp.webp)

La coincidencia del identificador y la diferencia entre protocolos son indicios sólidos de que el DNS por UDP estaba siendo redirigido o intermediado en algún punto. No puedo atribuirlo definitivamente al router ni al operador sin observar el recorrido mediante pruebas adicionales.

Que `dig` muestre una IP como servidor consultado no certifica por sí solo quién procesó la petición. Esa fue la primera lección de esta investigación.

## 2. Cambiar de diseño sin cambiar de objetivo

Mi idea inicial era usar Unbound como resolutor recursivo, consultando directamente la jerarquía DNS. Ante la anomalía de UDP, decidí no dar por hecho ese camino. Elegí usarlo como reenviador autenticado y cifrado hacia Quad9 mediante DNS over TLS (DoT).

Antes de instalarlo comprobé que podía establecer una conexión TLS real al puerto 853:

```bash
timeout 10 openssl s_client -connect 9.9.9.9:853 \
  -servername dns.quad9.net \
  -verify_hostname dns.quad9.net \
  -verify_return_error -brief < /dev/null
```

El resultado mostró TLS 1.3, el nombre de Quad9 y una verificación correcta del certificado.

![Prueba OpenSSL de una conexión TLS 1.3 con certificado de dns.quad9.net verificado](/assets/img/blog/homelab-03/02-certificado-quad9.png)

La nueva arquitectura quedó así:

```text
                  Cliente (consulta DNS convencional)
                          |                 |
                       puerto 53         puerto 53
                          |                 |
                  dns01 .22            dns02 .20
                  Pi-hole              Pi-hole
                          |                 |
                  127.0.0.1:5335       127.0.0.1:5335
                  Unbound              Unbound
                          |                 |
                   TLS / TCP 853 — TLS / TCP 853
                          |                 |
                    Quad9: 9.9.9.9 / 149.112.112.112
```

Pi-hole mantiene el filtrado; Unbound reenvía las peticiones que necesitan llegar al DNS externo mediante TLS, verifica el certificado y puede validar DNSSEC. Cada placa tiene su propia instancia: no depende de la otra para resolver.

El tramo entre el cliente y Pi-hole continúa usando DNS convencional dentro de la red local. El cifrado introducido aquí protege el tramo Unbound–Quad9, no hace anónima toda mi navegación y sigue confiando en un proveedor DNS externo.

## 3. Configuración de Unbound

Instalé Unbound 1.26.3 en las Raspberry y utilicé el puerto local 5335, evitando la colisión con FTL en el 53.

```bash
sudo apt install -y unbound ca-certificates dnsutils
```

La configuración de referencia de este diseño se guarda en `/etc/unbound/unbound.conf.d/pihole-dot.conf`:

```yaml
server:
    interface: 127.0.0.1
    port: 5335
    do-ip4: yes
    do-ip6: no
    do-udp: yes
    do-tcp: yes
    access-control: 127.0.0.0/8 allow
    num-threads: 1
    verbosity: 1
    hide-identity: yes
    hide-version: yes
    harden-dnssec-stripped: yes
    tls-cert-bundle: "/etc/ssl/certs/ca-certificates.crt"

forward-zone:
    name: "."
    forward-tls-upstream: yes
    forward-first: no
    forward-addr: 9.9.9.9@853#dns.quad9.net
    forward-addr: 149.112.112.112@853#dns.quad9.net
```

Hay dos decisiones importantes: limitar Unbound a loopback y no permitir que el reenviador vuelva al modo recursivo ordinario si falla el encaminamiento configurado. Si no puede utilizar los reenviadores TLS, prefiero que el error sea visible y pueda investigarlo.

En la distribución instalada revisé también `unbound-resolvconf.service` y su configuración generada para evitar que las DNS heredadas del sistema introdujeran reenviadores no previstos. La configuración de DNS del sistema operativo y la del servicio se deben distinguir.

```bash
sudo unbound-checkconf
sudo systemctl disable --now unbound-resolvconf.service
sudo systemctl enable --now unbound
sudo systemctl restart unbound
sudo ss -lntup | grep -E ':(53|5335)\b'
```

Desde la interfaz de Pi-hole, en Settings → DNS, dejé como único servidor ascendente personalizado `127.0.0.1#5335` y desmarqué los resolutores públicos preconfigurados. Después reinicié FTL.

```bash
sudo systemctl restart pihole-FTL
```

No he habilitado accesos desde Internet ni cambiado el DHCP del router. El puerto 5335 queda reservado al propio equipo.

## 4. Comprobar DNS over TLS y DNSSEC

Para verificar el protocolo utilicé el registro de diagnóstico de Quad9:

```bash
dig @127.0.0.1 -p 5335 proto.on.quad9.net TXT +short
```

El resultado fue `"dot"`. Antes de modificar el diseño, la prueba a través de Pi-hole había devuelto NXDOMAIN. Ahora Quad9 identifica que recibió la consulta por DNS over TLS.

También hice dos pruebas complementarias de DNSSEC:

```bash
dig @127.0.0.1 -p 5335 +ad dnssec.works
dig @127.0.0.1 -p 5335 fail01.dnssec.works
```

La primera devolvió `NOERROR` y la marca `ad`; la segunda, que corresponde a un dominio con validación deliberadamente defectuosa, devolvió `SERVFAIL`. Comprobé que la cadena de resolución aceptaba datos válidos y rechazaba esos datos inválidos. Estas pruebas no aíslan cuál de los validadores (Unbound o Quad9) realizó cada comprobación.

![Resultado de las pruebas DoT y DNSSEC en dns01](/assets/img/blog/homelab-03/03-dnssec-dns01.webp)

*Pruebas directas contra Unbound en dns01.*

Repliqué la configuración en dns02 mediante SCP, instalé Unbound y repetí los mismos ensayos:

![Resultado de las pruebas DoT y DNSSEC en dns02](/assets/img/blog/homelab-03/04-dnssec-dns02.webp)

*Dns02 también devuelve dot, NOERROR con AD y SERVFAIL para el dominio inválido.*

## 5. La prueba completa desde Windows

La última comprobación fue desde fuera de las Raspberry, consultando explícitamente ambos Pi-hole:

```powershell
nslookup -type=TXT proto.on.quad9.net 192.168.0.22
nslookup -type=TXT proto.on.quad9.net 192.168.0.20
nslookup fjcanogra.es 192.168.0.22
nslookup fjcanogra.es 192.168.0.20
```

Los dos servidores devolvieron `dot` y resolvieron el dominio de mi propia web. Ya no era solo una prueba contra Unbound: estaba verificando la cadena cliente → Pi-hole → Unbound → Quad9.

## 6. Lo que me llevo al aula

Este montaje me permite enlazar varios contenidos de Servicios en Red y Servicios de Red e Internet: TCP frente a UDP, autoridades DNS, resolutores y reenviadores, filtros, certificados, DNSSEC, diagnóstico y diseño de servicios tolerantes a fallos.

DNSSEC y DoT no son lo mismo: uno permite verificar la autenticidad e integridad de los datos firmados y el otro protege el transporte entre extremos TLS. Tampoco basta con instalar un software para afirmar que se está utilizando; hacen falta pruebas que puedan contradecir nuestra hipótesis.

Queda por consolidar los backups, comprobar reinicios, sincronizar las políticas de los dos Pi-hole y ensayar la conmutación de un cliente. La red habitual de casa permanece independiente del laboratorio y el próximo gran paso será poner en marcha el servidor principal reutilizando un antiguo portátil.

No es el HomeLab definitivo, pero ya funciona y, sobre todo, sé qué he verificado y qué no.

## Referencias

- [Pi-hole: integración con Unbound](https://docs.pi-hole.net/guides/dns/unbound/) (la guía describe resolución recursiva; aquí he elegido reenvío DoT).
- [Unbound: referencia de configuración](https://unbound.docs.nlnetlabs.nl/en/latest/manpages/unbound.conf.html).
- [Quad9: prueba del protocolo DNS](https://docs.quad9.net/es/FAQ/).
- [Quad9: servicios y direcciones](https://docs.quad9.net/services/).
