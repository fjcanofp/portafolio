
# fjcanogra.es

Portafolio docente, profesional y técnico de
**Francisco Javier Cano Granado**.

Ingeniero informático · Docente de Formación Profesional · Desarrollador

Web: https://fjcanogra.es

## Objetivo

Este proyecto reúne documentación técnica, materiales docentes,
artículos y proyectos relacionados con la informática y la
Formación Profesional.

Los contenidos se organizan de forma progresiva:

Nivel → Ciclo → Módulo → Unidad → Contenido

El objetivo es conectar los fundamentos teóricos con la práctica
profesional mediante ejemplos, laboratorios, proyectos y
procedimientos de diagnóstico.

## Formación Profesional

### Grado Medio · SMR

- Servicios en Red (SER).

### Grado Superior · ASIR

- Servicios de Red e Internet (SRI).
- Implantación de Aplicaciones Web (IAW).

### Grado Superior · DAW

- Programación.
- Bases de Datos.

Los materiales se publican y actualizan progresivamente.

## Otras áreas

- Blog técnico y docente.
- Talleres de formación tecnológica.
- Proyectos de desarrollo de software.
- HomeLab, virtualización y administración de sistemas.
- Inteligencia artificial aplicada a la informática y la educación.

## Tecnologías

| Área | Tecnologías |
|---|---|
| Generación estática | Jekyll, Liquid |
| Contenidos | Markdown, HTML5 |
| Interfaz | SCSS, CSS, JavaScript |
| Control de versiones | Git, GitHub |
| Automatización | GitHub Actions |
| Alojamiento | GitHub Pages |
| Dominio | DonDominio |
| Desarrollo | Visual Studio Code |

## Arquitectura

```text
.github/workflows/  Automatización y auditorías
_cycles/            Ciclos formativos
_modules/           Módulos profesionales
_units/             Unidades didácticas
_posts/             Artículos del blog
_workshops/         Talleres
_data/              Datos reutilizables
_layouts/           Plantillas
_includes/          Componentes compartidos
assets/css/         Hojas de estilo
assets/js/          JavaScript
assets/img/         Imágenes y diagramas
assets/docs/        Documentos públicos
blog/               Listado de artículos
_config.yml         Configuración de Jekyll
search.json         Índice del buscador
robots.txt          Política de rastreo
```

## Funcionalidades

- Navegación por ciclos, módulos y unidades.
- Diseño adaptable a móviles, tabletas y escritorio.
- Temas claro y oscuro.
- Buscador interno con búsqueda de múltiples términos.
- Ordenación de resultados por relevancia.
- Índice de contenidos de las unidades.
- Identificación de la sección activa durante la lectura.
- Navegación entre unidades.
- Diagramas ampliables.
- Bloques de código y copia de comandos.
- Tablas adaptadas a pantallas pequeñas.
- Paginación del blog.
- Metadatos SEO y sitemap automático.
- Auditorías automatizadas.

## Flujo de desarrollo

```text
Rama de desarrollo
        |
        v
Cambios y commits
        |
        v
Compilación de Jekyll
        |
        v
Vista previa y auditoría
        |
        v
Pull Request
        |
        v
main
        |
        v
GitHub Pages
        |
        v
fjcanogra.es
```

La rama principal contiene la versión de producción.

Los cambios importantes se validan en una rama independiente
antes de incorporarse a main.

## Vista previa local

El workflow Preview site V2 permite compilar el sitio y
descargar el resultado como artefacto.

Una vez descomprimido, puede visualizarse mediante:

```bash
python -m http.server 8000
```

Acceso desde el navegador:

http://localhost:8000

## Control de calidad

| Workflow | Finalidad |
|---|---|
| Audit site | Compilación y revisión de enlaces internos |
| Preview site V2 | Generación de una vista previa descargable |
| Audit external links | Revisión manual de enlaces externos |

Antes de publicar se comprueban:

- Compilación correcta de Jekyll.
- Navegación y enlaces internos.
- Visualización responsive.
- Funcionamiento del buscador.
- Etiquetas canonical.
- Sitemap y política de indexación.

## Publicación de materiales docentes

Las unidades didácticas se organizan mediante metadatos
YAML y contenidos Markdown.

Cuando corresponde, incluyen:

- Resultados de aprendizaje (RA).
- Criterios de evaluación (CE).
- Fundamentos teóricos.
- Ejemplos y procedimientos técnicos.
- Diagramas de infraestructura.
- Comandos y configuraciones.
- Guías de laboratorio.
- Diagnóstico y resolución de problemas.

Los enunciados de evaluación, soluciones reservadas y
documentación privada se gestionan fuera del sitio público.

## Seguridad y privacidad

- Uso de HTTPS.
- Control de versiones mediante Git.
- Separación entre desarrollo y producción.
- Principio de mínimo privilegio en las automatizaciones.
- Exclusión de credenciales y secretos del repositorio.
- Documentación privada fuera del repositorio público.

Las etiquetas noindex y las exclusiones del sitemap no
constituyen mecanismos de control de acceso.

## SEO

La configuración permite controlar la indexación global
y excluir páginas concretas de los motores de búsqueda.

La activación de la indexación se realizará tras completar
la revisión de contenidos y metadatos.

## Derechos de autor

© Francisco Javier Cano Granado.

Todos los derechos reservados, salvo indicación expresa
en un contenido concreto.

La disponibilidad pública de los materiales no implica
una licencia abierta de reutilización o redistribución.

## Contacto

- Web: https://fjcanogra.es
- Correo: contacto@fjcanogra.es
- LinkedIn: https://www.linkedin.com/in/fjcanogra/
- GitHub: https://github.com/fjcanofp
