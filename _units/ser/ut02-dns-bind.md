---
title: 'UT02 · Resolución de nombres: DNS con BIND9'
description: 'DNS en Debian 13: networking, Kea, BIND9, zonas, caché y diagnóstico.'
summary: Resolución de nombres y administración de BIND9 en una red local.
module_key: ser
cycle_key: smr
order: 2
module_title: Servicios en Red
module_code: '0227'
cycle_title: Sistemas Microinformáticos y Redes
course: 2.º SMR
unit: UT02
hours: 18
level: base-intermedio
authors:
- fjcano
reviewers:
- fjcano
rights: all-rights-reserved
version: '3.0'
last_reviewed: '2026-12-11'
visibility: public
ra:
- RA2
ce:
- RA2.a
- RA2.b
- RA2.c
- RA2.d
- RA2.e
- RA2.f
- RA2.g
- RA2.h
tags:
- dns
- bind9
- debian13
- kea
- networking
- ra2
permalink: /docencia/smr/ser/ut02/
published: true
toc:
- title: Introducción
  id: introduccion
- title: Resultado de aprendizaje y criterios
  id: ra-ce
- title: Resolución local y jerarquía DNS
  id: fundamentos
- title: Autoridad, recursión, caché y TTL
  id: cache
- title: Registros y zonas
  id: registros
- title: Laboratorio y direccionamiento
  id: laboratorio
- title: Direcciones persistentes con networking (ifupdown)
  id: networking
- title: Instalación de BIND9 y servicio
  id: bind
- title: Caché y reenviadores en BIND9
  id: reenviadores
- title: 'Zona directa: SOA, NS, A, CNAME y MX'
  id: directa
- title: Zona inversa y PTR
  id: inversa
- title: Integración con Kea y clientes
  id: clientes
- title: Consultas y lectura de resultados
  id: consultas
- title: Primario, secundario y transferencia de zona
  id: transferencias
- title: Diagnóstico y recuperación
  id: diagnostico
- title: Referencias técnicas
  id: recursos
- title: Síntesis
  id: cierre
---

## 1. Introducción {#introduccion}

El servicio DNS (Domain Name System) permite localizar recursos mediante nombres en lugar de depender de direcciones numéricas. El cambio de dirección de un servidor no obliga a modificar todas las aplicaciones que lo utilizan si el nombre se mantiene y se actualiza el registro correspondiente.

DNS es una base de datos distribuida y jerárquica. En una red local permite publicar nombres propios, resolver nombres externos y distribuir información entre servidores. No sustituye a DHCP ni al enrutamiento: cada servicio resuelve un problema diferente.

## 2. Resultado de aprendizaje y criterios {#ra-ce}

**RA2. Instala servicios de resolución de nombres, describiendo sus características y aplicaciones.**

| CE | Alcance del criterio (síntesis) |
|---|---|
| RA2.a | Identificación de situaciones que requieren resolución de nombres. |
| RA2.b | Clasificación de los mecanismos de resolución. |
| RA2.c | Estructura, nomenclatura y funcionamiento de sistemas jerárquicos. |
| RA2.d | Instalación del servicio jerárquico. |
| RA2.e | Caché de respuestas externas para equipos de la red local. |
| RA2.f | Registros de una zona, alias y correo. |
| RA2.g | Trabajo en grupo y transferencias de zona entre servidores. |
| RA2.h | Comprobación del servicio. |

Referencia: [Real Decreto 1691/2007, módulo 0227](https://www.boe.es/buscar/doc.php?id=BOE-A-2008-819).

## 3. Resolución local y jerarquía DNS {#fundamentos}

![Jerarquía de nombres]({{ '/assets/docencia/ser/ut02/dns/v3_jerarquia.svg' | relative_url }})
El fichero `/etc/hosts` de Linux (en Windows, `C:\Windows\System32\drivers\etc\hosts`) permite asociar nombres a IP en un equipo. Por ejemplo, `192.168.50.80 www.demo.ser.test`. Su alcance es local; no es una zona DNS ni se distribuye automáticamente. El orden de resolución del sistema Linux puede consultarse en `grep '^hosts:' /etc/nsswitch.conf`. `getent hosts` sigue la resolución del sistema; `dig` consulta DNS, no el fichero hosts.

La raíz (`.`) se sitúa por encima de dominios de nivel superior como `.es` o `.com`. El nombre `www.demo.ser.test.` se lee de derecha a izquierda: raíz, TLD `test`, dominio `ser.test`, subdominio `demo` y nombre `www`. `.test` está reservado para pruebas; la zona privada se configura en el servidor local y no se delega en el DNS público.

**Dominio**: rama del espacio de nombres. **Zona**: parte administrada de esa rama; puede excluir subdominios delegados. **FQDN**: nombre completo; el punto final lo identifica como absoluto en los ficheros de zona. Un nombre relativo como `www` se completa con el origen de la zona.

## 4. Autoridad, recursión, caché y TTL {#cache}

![Resolución local y externa]({{ '/assets/docencia/ser/ut02/dns/v3_resolucion.svg' | relative_url }})
El cliente solicita una respuesta a su resolver. Un servidor autoritativo conoce los datos de las zonas que aloja; un resolver recursivo obtiene respuestas en nombre del cliente. En Internet puede consultar raíz, TLD y servidor autoritativo de manera iterativa. En este laboratorio BIND combina autoridad para la zona privada y recursión restringida a la LAN mediante reenviadores.

Una respuesta externa almacenada se reutiliza hasta agotar su TTL (segundos). El TTL no es el serial: el primero regula la caché; el segundo identifica la versión de una zona. La caché negativa conserva durante un tiempo respuestas de inexistencia. `forward only` obliga a usar los reenviadores configurados; `forward first` permite recurrir a resolución iterativa cuando no responden. En el laboratorio se utiliza `forward only` para facilitar el diagnóstico. Los DNS públicos de ejemplo se sustituyen por resolutores permitidos por la red si fuera necesario.

## 5. Registros y zonas {#registros}

| Tipo | Finalidad | Ejemplo |
|---|---|---|
| SOA | Origen de autoridad y parámetros de la zona | serial, refresh, retry, expire |
| NS | Servidor autoritativo | dns1.demo.ser.test. |
| A | Nombre a IPv4 | www → 192.168.50.80 |
| AAAA | Nombre a IPv6 | www → 2001:db8::80 (ejemplo documental) |
| CNAME | Alias a nombre canónico | intranet → www.demo.ser.test. |
| MX | Servidor de correo y preferencia | 10 mail.demo.ser.test. |
| PTR | Dirección a nombre | 80 → www.demo.ser.test. |

Un CNAME no apunta a una IP y no puede coexistir con otros datos normales en su mismo nombre. MX apunta a un nombre con dirección propia; menor preferencia numérica significa mayor prioridad. Un registro A no instala un servicio web, ni un MX instala un servidor de correo. Para IPv4 /24, la inversa de 192.168.50.0/24 es `50.168.192.in-addr.arpa.`: se invierten los tres octetos de red y el último es el nombre del registro PTR. A y PTR se mantienen por separado.

## 6. Laboratorio y direccionamiento {#laboratorio}

![Topología de red y servidores]({{ '/assets/docencia/ser/ut02/dns/v3_laboratorio.svg' | relative_url }})
Se reutiliza Red A del laboratorio Kea: red interna de VirtualBox, un servidor Debian con NAT para actualizaciones y una interfaz interna para servicios. La segunda red de DHCP puede conservarse; DNS se trabaja inicialmente en Red A. No se conecta Kea en modo puente ni se instala otro DHCP en ese segmento.

| Elemento | Dirección o configuración | Función |
|---|---|---|
| Red A | 192.168.50.0/24 | Red interna SER-LAB (o nombre existente) |
| Debian 13 | 192.168.50.10/24 | Kea y BIND9 |
| WAN Debian | Automática por NAT VirtualBox | Ruta por defecto real |
| Cliente | DHCP de Kea | IP del pool existente; no tiene IP fija obligatoria |
| Cliente alternativo | 192.168.50.90/24, si libre | IP fija solo si se necesita |
| Windows Server 2025 | 192.168.50.20/24 | Segundo DNS, más adelante |
| WAN Windows | NAT VirtualBox | Acceso exterior propio |
| Zona Debian | demo.ser.test | Zona privada |
| Registros de inventario | .80, .81, .82 | www, files, mail |

Las IP de infraestructura y la alternativa fija se comprueban fuera del pool y de las reservas existentes antes de usarlas. El cliente tiene una única NIC en la red interna. No necesita Internet directo para resolver nombres externos: el servidor DNS consulta fuera por su WAN. Sin un router real no se anuncia ni configura gateway en la LAN. El gateway de la WAN no se copia al cliente. RRAS no interviene en esta unidad.

## 7. Direcciones persistentes con networking (ifupdown) {#networking}

En Debian 13 se identifica el gestor de red antes de editar. Desde la consola local de VirtualBox se ejecuta:

```bash
ip -br link
ip -br address
ip route
systemctl is-active networking NetworkManager systemd-networkd
ifquery --list
cat /etc/network/interfaces
```
`networking.service` utiliza ifupdown y `/etc/network/interfaces`. No se configura la misma NIC simultáneamente con NetworkManager o systemd-networkd. En VirtualBox se comparan las MAC de los adaptadores con `ip link`. `enp0s3` y `enp0s8` son nombres habituales, no universales. Si el servidor ya funciona con Kea, se conserva su fichero y cualquier interfaz de Red B; solo se ajustan las entradas necesarias. Antes de aislar el cliente se instalan las utilidades de consulta (`sudo apt install bind9-dnsutils`) y, si se precisa, un cliente DHCP compatible. No se instala un segundo gestor de red sobre una NIC que funciona.

Se guarda copia y se abre el fichero:

```bash
sudo cp -a /etc/network/interfaces /etc/network/interfaces.bak-ut02
sudo nano /etc/network/interfaces
```
Configuración de referencia para un servidor con dos NIC (si existe `source /etc/network/interfaces.d/*`, se conserva y se evita duplicar entradas):

```ini
auto lo
iface lo inet loopback

# WAN: NAT de VirtualBox
allow-hotplug enp0s3
iface enp0s3 inet dhcp

# LAN: Red interna SER-LAB
auto enp0s8
iface enp0s8 inet static
    address 192.168.50.10/24
```
La LAN no incluye `gateway`. Antes de modificar una interfaz se baja con su configuración anterior (`sudo ifdown enp0s8` desde consola local); tras guardar, `sudo ifup enp0s8`. Si se modifica el fichero completo, puede reiniciarse `networking` desde la consola, con la correspondiente interrupción temporal de Kea. Se verifica después:

```bash
sudo systemctl status networking --no-pager
ip -br address
ip route
getent ahostsv4 www.debian.org
```
Resultado: LAN `.10/24`, WAN automática, ruta por defecto por WAN. El DNS de sistema del servidor se conserva operativo para APT; no se apunta a BIND hasta que funcione. Cuando se utiliza `sudo` y no está instalado, se accede como root con `su -` y se omite `sudo`.

En un cliente Linux gestionado por ifupdown, se identifica su NIC con `ip -br link`, se guarda copia con `sudo cp -a /etc/network/interfaces /etc/network/interfaces.bak-ut02`, se ejecuta `sudo ifdown enp0s3` y se abre `sudo nano /etc/network/interfaces`. El fichero contiene `auto lo`, `iface lo inet loopback` y, para su única NIC (aquí `enp0s3`):

```ini
auto enp0s3
iface enp0s3 inet dhcp
```
Tras guardar (`Ctrl+O`, Intro, `Ctrl+X`) se ejecuta `sudo ifup enp0s3`, `ip -br address` e `ip route`. Si se necesita configuración estática, se baja la NIC antes de editar y se sustituye la estrofa por:

```ini
auto enp0s3
iface enp0s3 inet static
    address 192.168.50.90/24
    dns-nameservers 192.168.50.10
```
Se guarda y se vuelve a ejecutar `sudo ifup enp0s3`. `dns-nameservers` se aplica mediante un gestor de resolución compatible, por ejemplo `resolvconf`/`openresolv`; no es una función universal de ifupdown. Se comprueba `ls -l /etc/resolv.conf`, `cat /etc/resolv.conf` y, si está activo systemd-resolved, `resolvectl status`. Con un fichero ordinario no gestionado puede establecerse `nameserver 192.168.50.10` en `/etc/resolv.conf` (previa copia); si está gestionado se corrige la fuente de configuración. No se sustituye un enlace simbólico a ciegas. En XFCE con NetworkManager, se utiliza la conexión cableada y sus propiedades IPv4 en lugar de mezclar gestores. Para renovar por ifupdown una interfaz ya configurada, se usa `sudo ifdown enp0s3 && sudo ifup enp0s3`; si falla, se verifica que exista un cliente DHCP compatible y que la NIC esté gestionada por ifupdown.

## 8. Instalación de BIND9 y servicio {#bind}

En Debian 13, BIND pertenece a la rama 9.20. Se instala con la WAN operativa:

```bash
sudo apt update
sudo apt install -y bind9 bind9-utils bind9-dnsutils
named -v
systemctl status named.service --no-pager
sudo ss -luntp | grep ":53"
sudo cp -a /etc/bind /etc/bind.bak-ut02
```
El fichero `/etc/bind/named.conf` incluye las opciones globales, las zonas locales y las zonas predeterminadas. Se conserva esa estructura. Si el puerto 53 ya está ocupado, se identifica el proceso y la dirección concreta antes de modificar servicios. No se detiene Kea: usa UDP 67/68, no 53.

## 9. Caché y reenviadores en BIND9 {#reenviadores}

Se prueba desde Debian el acceso a los resolutores externos (`dig @1.1.1.1 www.debian.org A`, y el segundo si procede). En `/etc/bind/named.conf.options` se utiliza el siguiente bloque de referencia, manteniendo una sola sección `options`:

```conf
options {
    directory "/var/cache/bind";
    listen-on { 127.0.0.1; 192.168.50.10; };
    listen-on-v6 { none; };
    recursion yes;
    allow-query { 127.0.0.1; 192.168.50.0/24; };
    allow-recursion { 127.0.0.1; 192.168.50.0/24; };
    allow-query-cache { 127.0.0.1; 192.168.50.0/24; };
    allow-transfer { none; };
    forwarders { 1.1.1.1; 8.8.8.8; };
    forward only;
    dnssec-validation auto;
};
```
La escucha se limita a loopback y Red A, y la recursión y caché se restringen a esos orígenes. IPv6 queda fuera de este laboratorio IPv4, no desactivado globalmente. Se valida y aplica:

```bash
sudo named-checkconf
sudo rndc reload
sudo rndc flushname www.debian.org
dig @192.168.50.10 www.debian.org A +noall +answer +stats
dig @192.168.50.10 www.debian.org A +noall +answer +stats
```
La respuesta externa debe ser válida; la segunda consulta puede mostrar TTL restante menor y tiempo de respuesta inferior. El tiempo por sí solo no prueba caché. Se puede consultar el contenido de la caché:

```bash
sudo rndc dumpdb -cache
sudo grep -i "www.debian.org" /var/cache/bind/named_dump.db
dig @192.168.50.10 www.debian.org A +norecurse
```
La ruta del volcado depende de `dump-file` y del directorio de trabajo. Una consulta sin recursión tras poblar caché puede devolver una respuesta no autoritativa almacenada. Un fallo de resolución externa no implica un error en las zonas privadas.

## 10. Zona directa: SOA, NS, A, CNAME y MX {#directa}

Se declara la zona en `/etc/bind/named.conf.local`, conservando las demás declaraciones existentes:

```conf
zone "demo.ser.test" {
    type primary;
    file "/etc/bind/db.demo.ser.test";
    allow-transfer { none; };
};
```
Se crea el fichero `/etc/bind/db.demo.ser.test` con el siguiente contenido:

```dns
$TTL 300
@ IN SOA dns1.demo.ser.test. admin.demo.ser.test. (
    2026121101 ; serial
    120        ; refresh
    60         ; retry
    86400      ; expire
    60         ; negative cache
)
@ IN NS dns1.demo.ser.test.
dns1 IN A 192.168.50.10
www IN A 192.168.50.80
files IN A 192.168.50.81
mail IN A 192.168.50.82
intranet IN CNAME www.demo.ser.test.
@ IN MX 10 mail.demo.ser.test.
```
`@` representa el origen de la zona; `IN` es la clase Internet. El SOA incluye nombre del primario, contacto (`admin.demo.ser.test.` representa admin@demo.ser.test), serial, refresh, retry, expire y TTL negativo. Se usan intervalos cortos para el laboratorio, no como recomendación de producción. Cada cambio publicado incrementa el serial de la zona afectada. Un FQDN sin punto final se convierte en relativo al origen, por lo que un CNAME puede terminar duplicando el dominio. La zona se valida con `sudo named-checkzone demo.ser.test /etc/bind/db.demo.ser.test`.

## 11. Zona inversa y PTR {#inversa}

Se añade una segunda declaración en `named.conf.local`:

```conf
zone "50.168.192.in-addr.arpa" {
    type primary;
    file "/etc/bind/db.192.168.50";
    allow-transfer { none; };
};
```
El fichero `/etc/bind/db.192.168.50` contiene:

```dns
$TTL 300
@ IN SOA dns1.demo.ser.test. admin.demo.ser.test. (
    2026121101 ; serial
    120        ; refresh
    60         ; retry
    86400      ; expire
    60         ; negative cache
)
@ IN NS dns1.demo.ser.test.
10 IN PTR dns1.demo.ser.test.
80 IN PTR www.demo.ser.test.
81 IN PTR files.demo.ser.test.
82 IN PTR mail.demo.ser.test.
```
Se valida la configuración completa antes de publicarla:

```bash
sudo named-checkconf
sudo named-checkzone demo.ser.test /etc/bind/db.demo.ser.test
sudo named-checkzone 50.168.192.in-addr.arpa /etc/bind/db.192.168.50
sudo named-checkconf -z
sudo rndc reload
systemctl status named.service --no-pager
```
Si aparece un error, se corrige antes de recargar. Un servicio activo puede seguir sirviendo la versión anterior de una zona tras una recarga fallida; se revisa el resultado de `rndc`, los registros del servicio y la respuesta real.

## 12. Integración con Kea y clientes {#clientes}

Kea puede seguir asignando IPv4 y anunciar el DNS por la opción 6. En el servidor se guarda una copia del fichero `/etc/kea/kea-dhcp4.conf`; dentro del objeto `subnet4` correspondiente a Red A se añade o actualiza el elemento `domain-name-servers` de `option-data`:

```json
"option-data": [
    { "name": "domain-name-servers", "data": "192.168.50.10" }
]
```
Es un fragmento, no un fichero completo: si ya hay `option-data`, se modifica la entrada existente y se conservan otras opciones válidas, los pools, reservas, interfaces y Red B. Se evita duplicar la clave. En ausencia de router real no se anuncia `routers` en Red A. La opción de subred puede prevalecer sobre la global; se revisan también opciones particulares de reserva si las hubiera.

```bash
sudo cp -a /etc/kea/kea-dhcp4.conf /etc/kea/kea-dhcp4.conf.bak-dns
sudo nano /etc/kea/kea-dhcp4.conf
sudo kea-dhcp4 -t /etc/kea/kea-dhcp4.conf
sudo systemctl restart kea-dhcp4-server
systemctl status kea-dhcp4-server --no-pager
```
Tras renovar la concesión del cliente (ifdown/ifup, o `ipconfig /release` y `ipconfig /renew` en Windows), se comprueban dirección, DNS efectivo y resolución normal. En Windows, `ncpa.cpl` → Ethernet → Propiedades → TCP/IPv4 permite elegir IP y DNS automáticos; también se puede mantener IP automática y configurar DNS manualmente para una prueba. En Linux se comprueba el resolver según el gestor descrito anteriormente. No se configura un DNS público como alternativo del cliente cuando debe resolver una zona privada: no conoce esa zona.

## 13. Consultas y lectura de resultados {#consultas}

Las consultas explícitas permiten aislar el servidor; las consultas sin indicar IP prueban el resolver efectivo del cliente.

```bash
dig @192.168.50.10 demo.ser.test SOA +norecurse
dig @192.168.50.10 demo.ser.test NS +norecurse
dig @192.168.50.10 www.demo.ser.test A
dig @192.168.50.10 intranet.demo.ser.test CNAME
dig @192.168.50.10 demo.ser.test MX
dig @192.168.50.10 -x 192.168.50.80
```

```bash
dig www.demo.ser.test A
getent ahostsv4 www.demo.ser.test
host intranet.demo.ser.test 192.168.50.10
nslookup www.demo.ser.test 192.168.50.10
dig @192.168.50.10 noexiste.demo.ser.test A
dig @192.168.50.10 www.demo.ser.test A +tcp
```
En `dig`: `status: NOERROR` indica una consulta procesada; `NXDOMAIN` indica inexistencia del nombre; `NOERROR` sin respuesta puede indicar que existe el nombre pero no ese tipo de registro; `SERVFAIL` es un fallo al resolver; `REFUSED` indica rechazo por política; un timeout significa que no se recibió respuesta útil. `aa` identifica respuesta autoritativa, `rd` solicita recursión y `ra` indica que se ofrece recursión. `SERVER` identifica el DNS consultado. El registro A de www devuelve .80; el CNAME devuelve el nombre de www; MX devuelve prioridad 10 y mail; PTR devuelve el FQDN de www. Las consultas locales usan UDP o TCP 53; una transferencia completa usa TCP 53.

## 14. Primario, secundario y transferencia de zona {#transferencias}

![Transferencia entre Debian y Windows]({{ '/assets/docencia/ser/ut02/dns/v3_transferencia.svg' | relative_url }})
Un secundario es autoritativo para la copia de la zona, pero no es el lugar donde se editan sus registros. BIND 9.20 deniega transferencias salientes si no se autorizan. En la fase de integración se autoriza exclusivamente al servidor Windows .20 y se declara como NS con su A y PTR. Se amplían las dos zonas existentes, no se crean declaraciones duplicadas. `also-notify` permite notificar al secundario explícitamente. La configuración completa y las pruebas se desarrollan en el [bloque Windows Server 2025]({{ '/docencia/smr/ser/ut02-windows/' | relative_url }}). El serial debe aumentar tanto si se modifica la directa como si se modifica la inversa (cada una tiene su propio serial).

## 15. Diagnóstico y recuperación {#diagnostico}

| Síntoma | Comprobación inicial | Interpretación |
|---|---|---|
| Cliente sin IP | `ip -br a`, concesión Kea | Red/DHCP, no DNS |
| `dig @IP` funciona y consulta normal no | DNS efectivo, hosts | Configuración del cliente |
| Timeout | IP, red interna, `ss`, firewall | Servicio inaccesible |
| REFUSED | `allow-query`, `allow-recursion` | Política |
| NXDOMAIN en zona local | Nombre, origen, fichero | Registro inexistente |
| SERVFAIL | `named-checkconf -z`, journal | Zona/recursión/validación |
| Local funciona y externo no | WAN, `dig @forwarder` | Reenvío o salida exterior |
| Secundario antiguo | SOA de ambos y TCP 53 | Serial o transferencia |

`sudo journalctl -u named.service -n 50 --no-pager` muestra los últimos eventos; `sudo rndc status` permite comprobar el estado de BIND. Si hay firewall, se permiten UDP y TCP 53 únicamente en Red A (no se desactiva todo el cortafuegos). La restauración consiste en recuperar la copia del fichero afectado, validar y recargar; la configuración de Kea se restaura por separado si se ha modificado.

## 16. Referencias técnicas {#recursos}

- [Currículo estatal · RD 1691/2007](https://www.boe.es/buscar/doc.php?id=BOE-A-2008-819)
- [Debian · interfaces(5)](https://manpages.debian.org/trixie/ifupdown/interfaces.5.en.html)
- [Debian · resolvconf(8)](https://manpages.debian.org/trixie/resolvconf/resolvconf.8.en.html)
- [Debian · BIND9](https://packages.debian.org/trixie/bind9)
- [BIND 9.20 · configuración](https://bind9.readthedocs.io/en/v9.20.0/reference.html)
- [BIND · manuales](https://bind9.readthedocs.io/en/stable/manpages.html)
- [Kea · DHCPv4](https://kea.readthedocs.io/en/kea-2.6.3/arm/dhcp4-srv.html)
- [RFC 2606 · dominios reservados](https://www.rfc-editor.org/rfc/rfc2606)

## 17. Síntesis {#cierre}

DNS aporta resolución de nombres; DHCP distribuye configuración IP y puede indicar qué DNS utilizar. El servidor autoritativo mantiene zonas y el resolver reutiliza o busca respuestas externas. La validación y las consultas permiten distinguir errores de red, de configuración y de datos. Una zona secundaria permite disponer de otra copia autoritativa mientras no expire.

[Continuación: DNS en Windows Server 2025]({{ '/docencia/smr/ser/ut02-windows/' | relative_url }})
