---
layout: post
title: "HomeLab #02 · De dos Raspberry Pi a mis primeros servidores DNS"
description: "Reutilizo dos Raspberry Pi, pongo en marcha Pi-hole y compruebo qué ocurre cuando uno de mis servidores deja de responder."
date: 2026-12-23
categories: [HomeLab]
tags: [raspberry-pi, pi-hole, dns, redes, linux, homelab]
published: false
---

En la primera entrada de esta serie planteaba una idea: construir un laboratorio doméstico con material que ya tenía, aprender con él y, de paso, llevar parte de esas experiencias al aula. Hoy el proyecto ha dejado de ser una lista de posibles compras y servicios. Ya tengo mis dos primeros servidores DNS funcionando.

Y, como casi siempre ocurre en informática, lo más interesante no ha sido instalar el software, sino comprobar qué estaba instalando, dónde y por qué.

## 1. Dos placas, pero no dos Raspberry Pi 2

Mi primera sorpresa fue descubrir que las placas no eran exactamente iguales. En lugar de dar por buena mi memoria, recurrí a Linux para identificar el modelo y los recursos de cada equipo:

```bash
cat /proc/device-tree/model; echo
lscpu
lsblk
free -h
```

Después de reorganizar las tarjetas y las funciones de cada dispositivo, esta es la distribución:

| Característica | dns01 | dns02 |
| --- | --- | --- |
| Modelo | Raspberry Pi 3 Model B+ | Raspberry Pi 2 Model B, rev. 1.1 |
| Procesador | Cortex-A53, 4 núcleos | Cortex-A7, 4 núcleos |
| RAM nominal | 1 GB | 1 GB |
| microSD | 16 GB | 8 GB |
| Sistema | Raspberry Pi OS Lite, 32 bits | Raspberry Pi OS Lite, 32 bits |
| IPv4 privada | 192.168.0.22 | 192.168.0.20 |

El sistema está basado en Debian 13 (Trixie). La Pi 3 admite instrucciones de 64 bits, pero en este laboratorio ambas arrancan un sistema de 32 bits. Para el trabajo que voy a hacer, de momento no necesito cambiar de arquitectura.

Las dos están conectadas por Ethernet. También he comprobado almacenamiento, memoria, temperatura y avisos de alimentación:

```bash
df -h /
free -h
vcgencmd measure_temp
vcgencmd get_throttled
```

En la Pi 2, ya con Pi-hole instalado, observé 3,8 GB disponibles en la partición raíz, aproximadamente 790 MiB de memoria disponible y 36,9 °C. El valor de `get_throttled` fue `0x0`: en esa comprobación no había indicadores de limitación ni de subtensión registrados desde el arranque. Son fotografías del estado del sistema, no un ensayo de carga prolongado.

## 2. Direcciones IP: antes de asignar, comprobar

Al principio tenía previstas otras dos direcciones. Las pruebas de conectividad y la información de vecinos de la red mostraron que no podía asumir que estaban libres.

Una de las cosas que más me interesa de este proyecto es trabajar como lo haría en una instalación real: comprobar, identificar y documentar antes de tocar.

Opté por mantener las direcciones que ya utilizaban las Raspberry y reservarlas en el DHCP del router. Tras reiniciar, comprobé que cada placa conservaba su dirección. Al intercambiar tarjetas aprendí otra distinción importante: el nombre de host y la configuración del sistema viajan en la tarjeta; la MAC física de Ethernet pertenece a la placa.

La red doméstica sigue utilizando el router en `192.168.0.1` como puerta de enlace, DHCP y DNS habitual. No he convertido una prueba de laboratorio en un cambio de red para toda la casa.

## 3. Pi-hole y una prueba que sí demuestra el bloqueo

Instalé Pi-hole en los dos equipos. En esta sesión las versiones observadas fueron Core 6.7, Web 6.6.2 y FTL 6.9.1. Ambos escuchaban en el puerto DNS 53 y tenían activado el bloqueo.

```bash
sudo pihole status
pihole version
systemctl is-enabled pihole-FTL
systemctl is-active pihole-FTL
```

Para comprobarlo, no me limité a abrir el panel de administración. Desde Windows consulté un dominio de ejemplo contra el primer servidor:

```powershell
nslookup example.org 192.168.0.22
```

La primera consulta devolvió direcciones IP públicas. A continuación añadí una regla temporal en dns01:

```bash
sudo pihole deny example.org
```

Repetí la consulta de Windows y, esta vez, obtuve `0.0.0.0` y `::`. El Query Log registró el bloqueo de los registros A y AAAA. Después retiré la regla para no dejar un bloqueo artificial en el servicio:

```bash
sudo pihole deny remove example.org
```

![Registro de consultas de Pi-hole: example.org permitido inicialmente y bloqueado tras añadir la regla](/assets/img/blog/homelab-02/01-bloqueo-dns.webp)

*Prueba real: resolución inicial, bloqueo explícito y verificación mediante el registro de consultas.*

Este ejercicio me parece especialmente útil para Servicios en Red: un DNS puede responder correctamente sin devolver la IP real de un dominio, porque también puede aplicar una política de filtrado. Pi-hole no elimina todos los anuncios ni sustituye un cortafuegos; filtra consultas a nivel de nombre de dominio.

## 4. ¿Qué pasa si apago un servidor DNS?

Quería que los servidores fueran independientes. Detuve temporalmente FTL en uno y consulté los dos desde mi cliente Windows:

```bash
sudo systemctl stop pihole-FTL
```

```powershell
nslookup debian.org 192.168.0.22
nslookup debian.org 192.168.0.20
```

Con dns01 detenido, la consulta explícita a su IP agotó el tiempo de espera, mientras que dns02 respondió. Restauré dns01 y repetí el ensayo a la inversa. El comportamiento fue el esperado. Al terminar restauré ambos servicios:

```bash
sudo systemctl start pihole-FTL
sudo pihole status
```

Realicé una última prueba: con ambos servicios detenidos, Windows seguía consultando al router y resolvió dominios de Internet. Su configuración de DNS habitual todavía apuntaba a `192.168.0.1`.

![Windows resuelve dominios mediante el router mientras ambos servicios Pi-hole están detenidos](/assets/img/blog/homelab-02/02-router-independiente.webp)

*Esta prueba acredita que el cliente Windows conservaba su ruta DNS habitual, no una conmutación automática entre Pi-hole.*

He mantenido esa separación deliberadamente. Queda por probar el comportamiento de un cliente configurado con ambos servidores y comprobar su recuperación automática si uno falla. Dos instancias DNS tampoco equivalen a alta disponibilidad completa: comparten la red local, alimentación doméstica y otros puntos de fallo.

## 5. Documentar antes de ampliar

He exportado la configuración de los dos Pi-hole mediante Teleporter y guardado las copias fuera de las Raspberry. En adelante habrá que mantener sus políticas coherentes, comprobar la recuperación tras reinicios y documentar una restauración.

La instalación de esta noche ya es un buen ejemplo para el aula: identificar hardware heredado, configurar servicios, distinguir entre resolución y filtrado, comprobar registros y provocar un fallo controlado.

Pero los resultados también me dejaron una pregunta: ¿qué ocurre con una consulta DNS cuando sale de mi casa? Esa pregunta terminó cambiando el diseño de los dos servidores, como cuento en la siguiente entrada de la serie.

## Referencias

- [Pi-hole: instalación](https://docs.pi-hole.net/main/basic-install/).
- [Pi-hole: listas de permitidos y denegados](https://docs.pi-hole.net/guides/misc/allowlist-denylist/).
- [Raspberry Pi 3 Model B+](https://www.raspberrypi.com/products/raspberry-pi-3-model-b-plus/).
- [Raspberry Pi 2 Model B](https://www.raspberrypi.com/products/raspberry-pi-2-model-b/).
