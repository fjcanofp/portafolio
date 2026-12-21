# Procedimiento de publicación de contenidos

## 1. Principios generales

- Mantener la estructura de ciclos, módulos y unidades.
- Evitar duplicidades de contenidos y direcciones URL.
- Utilizar una redacción técnica, clara y progresiva.
- Adaptar la profundidad al nivel del ciclo formativo.
- Mantener la compatibilidad con los materiales anteriores.
- Verificar los procedimientos antes de publicarlos.

## 2. Organización

| Directorio | Contenido |
|---|---|
| _cycles | Ciclos formativos |
| _modules | Módulos profesionales |
| _units | Unidades didácticas |
| _posts | Artículos |
| _workshops | Talleres |
| assets/img | Imágenes y diagramas |
| assets/docs | Documentos públicos |

## 3. Unidades didácticas

Cada unidad debe incluir, cuando corresponda:

1. Introducción y objetivos.
2. Resultados de aprendizaje y criterios de evaluación.
3. Fundamentos teóricos.
4. Infraestructura necesaria.
5. Ejemplos y procedimientos guiados.
6. Comandos y archivos de configuración.
7. Comprobación del funcionamiento.
8. Diagnóstico de errores.
9. Referencias y documentación técnica.

Los procedimientos deben indicar dónde ejecutar cada comando,
qué resultado se espera y cómo verificarlo.

## 4. Diferenciación por nivel

### SMR

- Explicaciones progresivas.
- Mayor acompañamiento durante la configuración.
- Ejemplos concretos.
- Diagnóstico básico de incidencias.

### ASIR

- Infraestructuras profesionales.
- Integración de servicios.
- Seguridad y administración.
- Automatización y alta disponibilidad cuando proceda.
- Diagnóstico avanzado.

### DAW

- Desarrollo progresivo de aplicaciones.
- Buenas prácticas de programación.
- Persistencia y bases de datos.
- Pruebas, depuración y seguridad.
- Control de versiones.

## 5. Metadatos

Mantener los campos utilizados por las plantillas existentes:

- title
- description
- summary
- module_key
- cycle_key
- order
- unit
- hours
- level
- authors
- reviewers
- rights
- version
- last_reviewed
- visibility
- ra
- ce
- permalink

Los resultados de aprendizaje y criterios de evaluación
deben contrastarse con la normativa correspondiente.

## 6. Versionado

Actualizar version y last_reviewed cuando se realicen
modificaciones significativas.

Conservar las URL de los materiales publicados siempre
que sea posible.

## 7. Material reservado

Los siguientes contenidos no deben almacenarse
en el repositorio público:

- Enunciados de pruebas de evaluación reservadas.
- Soluciones destinadas exclusivamente al profesorado.
- Entregas del alumnado.
- Calificaciones y datos personales.
- Credenciales y configuraciones sensibles.

Las propiedades noindex, sitemap y visibility no sustituyen
a un sistema de control de acceso.

## 8. Publicación de módulos nuevos

Mientras un módulo no disponga de contenido suficiente:

    noindex: true
    sitemap: false

Retirar estas propiedades cuando existan materiales
suficientes para su publicación e indexación.

## 9. Lista de comprobación

- [ ] Metadatos completos.
- [ ] RA y CE contrastados.
- [ ] Nivel técnico adecuado.
- [ ] Comandos comprobados.
- [ ] Diagramas legibles.
- [ ] Enlaces internos correctos.
- [ ] Sin información privada.
- [ ] Vista previa revisada.
- [ ] Auditoría superada.
- [ ] Publicación autorizada.
