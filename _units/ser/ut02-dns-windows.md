---
title: UT02 · DNS en Windows Server 2025
description: 'DNS Server 2025: zonas estándar, registros y transferencias con BIND9.'
summary: Implementación de DNS con consola gráfica y PowerShell.
module_key: ser
cycle_key: smr
order: 2.1
module_title: Servicios en Red
module_code: '0227'
cycle_title: Sistemas Microinformáticos y Redes
course: 2.º SMR
unit: UT02
hours: 6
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
- ra2
- windows-server-2025
- transferencias
permalink: /docencia/smr/ser/ut02-windows/
published: true
toc:
- title: DNS en Windows Server 2025
  id: introduccion
- title: Laboratorio y red
  id: laboratorio
- title: Instalar el rol y restringir la escucha
  id: instalar
- title: Reenviadores y caché
  id: forwarders
- title: Crear una zona primaria estándar
  id: primaria
- title: Registros A, CNAME y MX
  id: registros
- title: Zona inversa de Windows
  id: inversa
- title: Comprobaciones y cliente
  id: consultas
- title: 'Integrar Debian y Windows: zonas secundarias'
  id: transferencia
- title: Cambios, serial y continuidad
  id: actualizacion
- title: Diagnóstico
  id: diagnostico
- title: Compatibilidad y documentación de versiones
  id: versiones
- title: Referencias técnicas
  id: recursos
- title: Síntesis
  id: cierre
---

## 1. DNS en Windows Server 2025 {#introduccion}

El rol DNS Server proporciona zonas directas e inversas, registros, resolución recursiva, caché y transferencias. El modelo DNS es el mismo que en BIND9; la administración se realiza con DNS Manager y PowerShell. Se emplean zonas estándar almacenadas en fichero, sin Active Directory ni actualizaciones dinámicas. Windows Server 2022 también soporta estas funciones, pero la referencia de este bloque es Windows Server 2025 con Experiencia de escritorio.

[Fundamentos y laboratorio Debian]({{ '/docencia/smr/ser/ut02/' | relative_url }})

## 2. Laboratorio y red {#laboratorio}

![Red A compartida]({{ '/assets/docencia/ser/ut02/dns/v3_laboratorio.svg' | relative_url }})
| Elemento | Valor |
|---|---|
| Red interna | Red A, 192.168.50.0/24 |
| Debian (Kea y BIND) | 192.168.50.10/24 |
| Windows LAN | 192.168.50.20/24 |
| Windows WAN | NAT de VirtualBox, IPv4 automática |
| Cliente | Kea, o .90/24 si libre |
| Zona Windows | win-demo.ser.test |
| Registros Windows | www .170, files .171, mail .172 |

Se apaga la VM para configurar en VirtualBox un adaptador NAT y otro en la misma red interna de Debian. No se usa puente. Desde Windows se abre `ncpa.cpl`, se identifican las NIC por MAC (`Get-NetAdapter`) y se renombran WAN-NAT y LAN-INTERNA. En propiedades IPv4 de LAN se establece .20, máscara 255.255.255.0, gateway vacío; se conserva el DNS de sistema operativo en WAN para instalación. Después se comprueban rutas y comunicación.

```powershell
Get-NetAdapter
Get-NetIPConfiguration
Get-NetRoute -DestinationPrefix "0.0.0.0/0"
Test-Connection 192.168.50.10 -Count 2
Test-NetConnection 1.1.1.1 -Port 443
```
La ruta por defecto corresponde a WAN. Si ICMP está filtrado, una consulta DNS real al Debian permite comprobar comunicación de aplicación. Se mantiene Kea como único DHCP. Si Windows conserva un DHCP de la UT01, se detiene ese servicio en esta VM antes de conectarla a Red A (`Stop-Service DHCPServer`, si existe y está en ejecución; se evita que vuelva a arrancar en este laboratorio). RRAS no es necesario: ambas NIC NAT de los servidores permiten salida propia, no la del cliente.

## 3. Instalar el rol y restringir la escucha {#instalar}

Administrador del servidor → Administrar → Agregar roles y características → Instalación basada en características o roles → servidor local → Servidor DNS → Agregar características → Instalar. Alternativamente, en PowerShell como administrador:

```powershell
Install-WindowsFeature DNS -IncludeManagementTools
Get-Service DNS
```
Se abre Administrador del servidor → Herramientas → DNS (o `dnsmgmt.msc`). En el árbol, clic derecho sobre el servidor → Propiedades → Interfaces → Solo las siguientes direcciones IP → seleccionar únicamente 192.168.50.20. Se comprueba la escucha mediante `Get-NetTCPConnection -LocalPort 53 -State Listen` y `Get-NetUDPEndpoint -LocalPort 53`. En el firewall se conserva el rol DNS y se limita el acceso a la LAN; no se deshabilita el firewall completo.

## 4. Reenviadores y caché {#forwarders}

DNS Manager → servidor → Propiedades → Reenviadores → Editar. Se incorporan los resolutores accesibles por WAN (por ejemplo 1.1.1.1 y 8.8.8.8). Para hacer la prueba determinista se desmarca el uso de sugerencias de raíz si no hay reenviadores disponibles. Equivalente PowerShell (reemplaza la lista):

```powershell
Set-DnsServerForwarder -IPAddress 1.1.1.1,8.8.8.8 -UseRootHint $false
Get-DnsServerForwarder
Resolve-DnsName www.debian.org -Server 192.168.50.20 -DnsOnly
```
La caché se puede observar activando Ver → Avanzada en DNS Manager y expandiendo Búsquedas en caché. En el laboratorio también puede limpiarse mediante `Clear-DnsServerCache -Force`, repetir una consulta y comparar los TTL. La resolución externa depende de la WAN del servidor, no de la salida directa del cliente.

## 5. Crear una zona primaria estándar {#primaria}

En DNS Manager → Zonas de búsqueda directa → botón derecho → Zona nueva. Se elige Zona principal, nombre `win-demo.ser.test`, fichero nuevo `win-demo.ser.test.dns`, sin actualizaciones dinámicas. En un equipo no unido a AD no aparece la opción de almacenamiento en AD. PowerShell alternativo (no se repite si se hizo en GUI):

```powershell
Add-DnsServerPrimaryZone -Name "win-demo.ser.test" -ZoneFile "win-demo.ser.test.dns" -DynamicUpdate None
```
La zona contiene SOA y NS iniciales. Se crea un A para `dns2` apuntando a .20. En propiedades de la zona → Servidores de nombres se establece `dns2.win-demo.ser.test.` con .20 y se retira el NS inicial si ya no corresponde. En Inicio de autoridad (SOA), se configura `dns2.win-demo.ser.test.` como servidor principal y `admin.win-demo.ser.test.` como contacto. Se conserva un serial válido. Es necesario que los nombres de NS tengan registros A coherentes.

## 6. Registros A, CNAME y MX {#registros}

En la zona directa, botón derecho → Host nuevo (A o AAAA): nombre `www`, IPv4 192.168.50.170; se repite para `files` .171 y `mail` .172. Alias nuevo (CNAME): alias `intranet`, destino `www.win-demo.ser.test.`. Nuevo agente de intercambio de correo (MX): host o dominio secundario vacío (raíz de la zona), servidor `mail.win-demo.ser.test.`, prioridad 10.

PowerShell, como alternativa a crear los mismos registros por GUI:

```powershell
$z = "win-demo.ser.test"
Add-DnsServerResourceRecordA -ZoneName $z -Name "dns2" -IPv4Address 192.168.50.20
Add-DnsServerResourceRecordA -ZoneName $z -Name "www" -IPv4Address 192.168.50.170
Add-DnsServerResourceRecordA -ZoneName $z -Name "files" -IPv4Address 192.168.50.171
Add-DnsServerResourceRecordA -ZoneName $z -Name "mail" -IPv4Address 192.168.50.172
Add-DnsServerResourceRecordCName -ZoneName $z -Name "intranet" -HostNameAlias "www.win-demo.ser.test."
Add-DnsServerResourceRecord -ZoneName $z -Name "." -MX -MailExchange "mail.win-demo.ser.test." -Preference 10
```
La creación de registros no implica instalar servicios web o de correo. Se usa A para direcciones, CNAME para alias y MX para indicar el servidor de correo.

## 7. Zona inversa de Windows {#inversa}

Zonas de búsqueda inversa → Zona nueva → Zona principal → IPv4 → ID de red `192.168.50` → fichero nuevo → sin actualizaciones dinámicas. Esta zona es de entrenamiento independiente de BIND: se consulta expresamente a Windows y no se ofrecen ambos servidores a los clientes como resolutores intercambiables mientras tengan zonas diferentes. En propiedades de la inversa se corrigen SOA y NS para que apunten a `dns2.win-demo.ser.test.`. Se crean PTR con clic derecho → Nuevo puntero (PTR), IP completa y nombre de host correspondiente; al crear A también existe la opción de crear PTR asociado si la inversa ya está creada.

```powershell
Add-DnsServerPrimaryZone -NetworkId "192.168.50.0/24" -ZoneFile "50.168.192.in-addr.arpa.dns" -DynamicUpdate None
Add-DnsServerResourceRecordPtr -ZoneName "50.168.192.in-addr.arpa" -Name "20" -PtrDomainName "dns2.win-demo.ser.test."
Add-DnsServerResourceRecordPtr -ZoneName "50.168.192.in-addr.arpa" -Name "170" -PtrDomainName "www.win-demo.ser.test."
```
La inversa Windows se retirará al integrar la réplica de Debian; dos primarios independientes de la misma zona no sincronizan los cambios.

## 8. Comprobaciones y cliente {#consultas}

En un cliente de Red A, se consulta expresamente a Windows (aunque Kea siga anunciando Debian). Para comprobar la resolución normal se puede mantener la IPv4 por DHCP y establecer temporalmente solo DNS .20 en las propiedades IPv4. Tras la prueba se restaura DNS automático. En Linux se usa el gestor real; con resolvconf activo se puede utilizar la estrofa estática descrita en Debian o realizar consultas explícitas sin alterar la IP.

```powershell
Get-DnsServerZone
Get-DnsServerResourceRecord -ZoneName "win-demo.ser.test"
Get-DnsServerResourceRecord -ZoneName "50.168.192.in-addr.arpa"
Resolve-DnsName www.win-demo.ser.test -Server 192.168.50.20 -Type A -DnsOnly
Resolve-DnsName intranet.win-demo.ser.test -Server 192.168.50.20 -Type CNAME -DnsOnly
Resolve-DnsName win-demo.ser.test -Server 192.168.50.20 -Type MX -DnsOnly
Resolve-DnsName 170.50.168.192.in-addr.arpa -Server 192.168.50.20 -Type PTR -DnsOnly
```

```bash
dig @192.168.50.20 www.win-demo.ser.test A +norecurse
dig @192.168.50.20 -x 192.168.50.170
dig @192.168.50.20 www.debian.org A
```
La respuesta `aa` de `dig` confirma autoridad. `Resolve-DnsName` permite comprobar valores, pero `dig` es más directo para observar las banderas del encabezado. La prueba de resolución normal debe efectuarse desde el cliente, no únicamente desde el servidor.

## 9. Integrar Debian y Windows: zonas secundarias {#transferencia}

![Zonas replicadas]({{ '/assets/docencia/ser/ut02/dns/v3_transferencia.svg' | relative_url }})
La integración conserva BIND como fuente de datos. Antes de retirar las zonas independientes de Windows se realiza una instantánea y se exportan los datos (`Export-DnsServerZone -Name "win-demo.ser.test" -FileName "p02-directa.bak.dns"`, y la inversa con otro nombre, en `%SystemRoot%\System32\dns`). Se conserva la copia de P02. En el escenario final de ejemplo se retiran ambas zonas de entrenamiento desde DNS Manager para que los clientes reciban la misma información privada de los dos DNS. No se elimina ninguna zona de Debian.

En Debian se añaden `dns2` (A .20 y NS) a la directa y su NS y PTR a la inversa. Se incrementa el serial de cada zona modificada. Se actualizan las declaraciones existentes de `named.conf.local`:

```conf
zone "demo.ser.test" {
    type primary;
    file "/etc/bind/db.demo.ser.test";
    allow-transfer { 192.168.50.20; };
    also-notify { 192.168.50.20; };
    notify yes;
};

zone "50.168.192.in-addr.arpa" {
    type primary;
    file "/etc/bind/db.192.168.50";
    allow-transfer { 192.168.50.20; };
    also-notify { 192.168.50.20; };
    notify yes;
};
```
Se valida cada fichero, `named-checkconf -z` y `rndc reload`. Se comprueba TCP 53 desde Windows: `Test-NetConnection 192.168.50.10 -Port 53`. En Windows, zonas de búsqueda directa → Zona nueva → Zona secundaria → nombre `demo.ser.test` → servidor maestro .10. En búsqueda inversa, Zona nueva → Zona secundaria → nombre de zona `50.168.192.in-addr.arpa` (o ID de red 192.168.50 si lo pide el asistente) → maestro .10. Alternativa por PowerShell:

```powershell
Add-DnsServerSecondaryZone -Name "demo.ser.test" -ZoneFile "demo.ser.test.dns" -MasterServers 192.168.50.10
Add-DnsServerSecondaryZone -Name "50.168.192.in-addr.arpa" -ZoneFile "50.168.192.in-addr.arpa.dns" -MasterServers 192.168.50.10
Get-DnsServerZone
Start-DnsServerZoneTransfer -Name "demo.ser.test"
Start-DnsServerZoneTransfer -Name "50.168.192.in-addr.arpa"
```
Se comparan SOA/serial y registros contra .10 y .20. En BIND `allow-transfer` limita qué IP puede transferir; una consulta AXFR desde el cliente no autorizado debe rechazarse (`dig @192.168.50.10 demo.ser.test AXFR`). Una transferencia puede ser completa (AXFR) o incremental (IXFR); no se presupone que una captura muestre ambas. El cliente no necesita autorización de transferencia para hacer consultas normales.

## 10. Cambios, serial y continuidad {#actualizacion}

Se incorpora en Debian `nuevo IN A 192.168.50.83` y su PTR `83 IN PTR nuevo.demo.ser.test.`; se incrementa el serial de ambas zonas, se valida y recarga. Windows recibe la notificación o comprueba el SOA según refresh; si hace falta se solicita la transferencia con `Start-DnsServerZoneTransfer` o la opción de transferir desde maestro en la consola. Se comparan ambos SOA y el nuevo A/PTR. Se comprueba autoridad con `dig @192.168.50.20 nuevo.demo.ser.test A +norecurse` y `dig @192.168.50.20 -x 192.168.50.83 +norecurse`.

Kea anuncia los dos DNS en Red A cuando ya sirven las mismas zonas:

```json
"option-data": [
    { "name": "domain-name-servers", "data": "192.168.50.10, 192.168.50.20" }
]
```
Tras validar y reiniciar Kea se renueva el cliente. Para comprobar continuidad, se detiene temporalmente **solo** BIND (`sudo systemctl stop named.service`), no Debian ni Kea. Una consulta explícita al secundario debe seguir devolviendo `aa` y los datos transferidos. Como comprobación complementaria se puede capturar en la NIC interna del secundario con Wireshark (`dns` o `tcp.port == 53`) durante una transferencia. Se identifica consulta SOA o AXFR/IXFR y se relaciona con el serial. La resolución automática con dos DNS puede requerir reintentos según el sistema; se registra el resultado sin prometer conmutación instantánea. Windows mantiene autoridad hasta el límite `expire` si no puede refrescar. Finalmente se ejecuta `sudo systemctl start named.service` y se comprueba de nuevo ambos servidores. La prueba no equivale a HA ni garantiza continuidad de DHCP si se apaga el servidor Debian.

## 11. Diagnóstico {#diagnostico}

| Problema | Comprobación |
|---|---|
| Zona local no responde | Servicio DNS, Interfaces, firewall, nombre y registro |
| Local sí, externa no | WAN, reenviadores, política de recursión |
| Zona secundaria vacía | IP maestro, nombre exacto, TCP 53 y allow-transfer |
| Datos antiguos | SOA/serial, notificación, refresh y transferencia |
| PTR distinto entre servidores | Zona inversa primaria antigua o réplica desactualizada |
| Cliente no usa DNS previsto | `ipconfig /all`, DNS efectivo, renovación Kea |

Los registros de eventos del servidor DNS se consultan desde Visor de eventos → Registros de aplicaciones y servicios (DNS Server, según instalación). En Debian, `journalctl -u named.service` muestra errores de carga/transferencia. No se modifica la zona principal para resolver una avería de transporte sin comprobar antes la red.

## 12. Compatibilidad y documentación de versiones {#versiones}

La documentación de Microsoft sobre el rol DNS, zonas estándar, registros y reenviadores se aplica a Windows Server 2022 y 2025. En las operaciones de esta unidad no hay una diferencia funcional obligatoria documentada. Los detalles visuales, compilaciones y ciclos de soporte pueden variar. La documentación oficial y los cmdlets disponibles (`Get-Command -Module DnsServer`) permiten comprobar compatibilidad de forma verificable. Los cambios de RRAS no condicionan el servicio DNS.

## 13. Referencias técnicas {#recursos}

- [Microsoft · instalar DNS](https://learn.microsoft.com/es-es/windows-server/networking/dns/quickstart-install-configure-dns-server)
- [Microsoft · zonas DNS](https://learn.microsoft.com/es-es/windows-server/networking/dns/manage-dns-zones)
- [Microsoft · registros](https://learn.microsoft.com/es-es/windows-server/networking/dns/manage-resource-records)
- [Microsoft · reenviadores](https://learn.microsoft.com/en-us/windows-server/networking/dns/configure-dns-forwarding)
- [Microsoft · transferencia](https://learn.microsoft.com/en-us/powershell/module/dnsserver/start-dnsserverzonetransfer?view=windowsserver2025-ps)
- [Microsoft · formación DNS](https://learn.microsoft.com/es-es/training/modules/implement-windows-server-dns/)

## 14. Síntesis {#cierre}

El servidor DNS de Windows utiliza los mismos conceptos que BIND: autoridad, zonas, registros, caché y transferencia. La integración con un primario Linux evita mantener dos fuentes independientes para la misma zona. El SOA y las consultas dirigidas a cada servidor permiten confirmar coherencia y continuidad.
