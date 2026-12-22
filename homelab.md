---
layout: page
title: "HomeLab & EduAI Lab"
description: "Laboratorio personal de sistemas, redes, virtualización, contenedores, automatización e inteligencia artificial aplicada a la Formación Profesional."
permalink: /homelab/
intro: "Un laboratorio tecnológico personal que conecta la experimentación, el aprendizaje y los problemas reales con la docencia de Formación Profesional."
---

**Estado del proyecto:** En desarrollo.

## Origen y finalidad

HomeLab & EduAI Lab nace con el objetivo de reutilizar hardware,
construir una infraestructura doméstica y experimentar con
tecnologías que puedan trasladarse al aula.

El proyecto combina administración de sistemas, servicios
de red, seguridad, despliegue de aplicaciones, automatización
e inteligencia artificial.

## Arquitectura

![Arquitectura inicial del HomeLab y EduAI Lab]({{ '/assets/img/blog/homelab-01/01-arquitectura.svg' | relative_url }})

*Arquitectura propuesta, sujeta a modificaciones durante
la implantación y las pruebas.*

## Infraestructura disponible

| Equipo | Finalidad prevista |
|---|---|
| Raspberry Pi 2 · Nodo 1 | DNS y filtrado mediante Pi-hole |
| Raspberry Pi 2 · Nodo 2 | Segundo nodo DNS y redundancia |
| Dell XPS 17 | Servidor de aplicaciones y contenedores |
| Portátil de desarrollo | Administración, programación y experimentación con IA |

## Líneas de desarrollo

### Sistemas y redes

- Administración de Linux.
- DNS, DHCP y acceso remoto privado.
- Virtualización y contenedores.
- Disponibilidad, monitorización y diagnóstico.
- Copias de seguridad y restauración.

### Implantación de aplicaciones

- Docker y Docker Compose.
- Bases de datos y almacenamiento persistente.
- Despliegue de servicios web.
- Automatización de tareas.
- Entornos de desarrollo y pruebas.

### Inteligencia artificial: EduAI Lab

- Experimentación con modelos locales.
- Asistentes documentales mediante RAG.
- Automatización mediante agentes.
- Integración de APIs y herramientas MCP.
- Aplicaciones educativas basadas en IA.

## Hoja de ruta

| Fase | Objetivo | Estado |
|---|---|---|
| 1 | Inventario y diagnóstico inicial del hardware | Realizado |
| 2 | Recuperación y preparación de los equipos | En desarrollo |
| 3 | Implantación de DNS con Pi-hole | Planificado |
| 4 | Servidor Linux y contenedores | Planificado |
| 5 | Seguridad, monitorización y copias | Planificado |
| 6 | Automatización y servicios de IA | Planificado |
| 7 | Integración de experiencias en el aula | Planificado |

## Aplicación docente

El laboratorio permite conectar contenidos de distintos
módulos mediante situaciones y necesidades reales.

- [Servicios en Red · SMR]({{ '/docencia/smr/ser/' | relative_url }})
- [Servicios de Red e Internet · ASIR]({{ '/docencia/asir/sri/' | relative_url }})
- [Implantación de Aplicaciones Web · ASIR]({{ '/docencia/asir/iaw/' | relative_url }})

Los servicios previstos se documentarán progresivamente
con configuraciones, pruebas, diagramas, incidencias
y decisiones técnicas.

## Diario del proyecto

{% for post in site.tags.homelab %}
- **{{ post.date | date: "%d/%m/%Y" }}** · [{{ post.title }}]({{ post.url | relative_url }})
{% endfor %}

---

[← Volver a Proyectos]({{ '/proyectos/' | relative_url }})
