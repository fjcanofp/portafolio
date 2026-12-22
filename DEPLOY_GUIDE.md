# Guía de mantenimiento y despliegue

## Entorno de producción

- Dominio: https://fjcanogra.es
- Repositorio: fjcanofp/portafolio
- Rama de producción: main
- Plataforma: GitHub Pages
- Generador: Jekyll

## 1. Preparación

Crear una rama de desarrollo a partir de main.

Realizar los cambios mediante commits pequeños
y descriptivos.

No modificar directamente producción durante
un rediseño importante.

## 2. Vista previa

Ejecutar el workflow Preview site V2.

Descargar el artefacto generado y descomprimirlo
en una carpeta local.

Desde dicha carpeta, ejecutar:

    py -m http.server 8000

Abrir:

    http://localhost:8000

## 3. Validación funcional

- Página de inicio.
- Navegación principal.
- Ciclos, módulos y unidades.
- Buscador.
- Modo claro y oscuro.
- Visualización móvil y escritorio.
- Diagramas y tablas.
- Blog y paginación.
- Sobre mí y currículum.

## 4. Auditorías

Ejecutar Audit site para comprobar la compilación
y los enlaces internos.

Ejecutar Audit external links cuando sea necesario
revisar referencias externas.

Investigar los errores antes de publicar.

## 5. SEO

Comprobar:

- Una etiqueta canonical por página.
- Dominio correcto en sitemap.xml.
- Exclusión de páginas no destinadas a indexación.
- Ausencia de referencias a localhost.
- Configuración de robots.txt.

La indexación global se controla mediante
public_indexing en _config.yml.

No activar la indexación hasta completar
la revisión editorial del sitio.

## 6. Despliegue

1. Crear una Pull Request hacia main.
2. Revisar los archivos modificados.
3. Comprobar las auditorías.
4. Resolver posibles conflictos.
5. Fusionar la rama.
6. Esperar al despliegue de GitHub Pages.
7. Comprobar el sitio en producción.

## 7. Recuperación ante incidencias

Si se detecta un fallo después de publicar:

1. Identificar el commit responsable.
2. Revertir los cambios mediante Git.
3. Ejecutar nuevamente las auditorías.
4. Publicar la versión corregida.

Evitar reescribir el historial de main.

## 8. Mantenimiento periódico

Mensualmente:

- Revisar enlaces externos.
- Comprobar dependencias.
- Revisar errores de navegación.
- Actualizar materiales técnicos.

Trimestralmente:

- Revisar accesibilidad.
- Comprobar rendimiento.
- Actualizar perfil profesional y CV.
- Revisar permisos y seguridad.

## 9. Google Search Console

Cuando se autorice la indexación:

1. Verificar la propiedad del dominio.
2. Activar public_indexing.
3. Publicar los cambios.
4. Comprobar robots.txt y sitemap.xml.
5. Enviar el sitemap.
6. Solicitar la indexación de páginas prioritarias.
7. Revisar periódicamente los informes.
