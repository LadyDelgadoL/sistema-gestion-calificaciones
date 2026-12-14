# GradeU

[Abre GradeU](Pagina_web/index.html) en un navegador moderno. Funciona sin servidor y sin conexión. No hace falta instalar dependencias para usarlo.

## Probar la aplicación

1. Descarga el [Excel de prueba](Pagina_web/prueba.xlsx) con 12 estudiantes ficticios o completa la [plantilla vacía](Pagina_web/plantilla.xlsx).
2. En **Importar**, escribe la materia, el curso o paralelo y el parcial. Selecciona el archivo y pulsa **Analizar archivo**.
3. En **Resumen**, consulta las recomendaciones por componente y los promedios extremos. En **Estudiantes**, pulsa un nombre para ver su ficha. Abre **¿Cómo se eligen las recomendaciones?** para consultar las reglas.
4. En **Estadísticas**, pulsa una barra individual para ir a la ficha correspondiente.

GradeU empieza sin registros. Los archivos se leen en el navegador. La materia, el curso y el parcial identifican cada grupo de notas. Si repites esa combinación, se pide confirmación antes de sustituir sus notas y fotos. La fila distingue nombres repetidos dentro de un archivo. Al cerrar o recargar la pestaña se pierde la sesión.

## Cómo recorrer el código

La aplicación tiene cinco vistas en un solo documento. El menú cambia la parte de la dirección que sigue a `#`. El navegador avisa a `mostrar()` y la función decide qué sección enseñar. Así se conservan los archivos importados mientras navegas.

| Archivo | Responsabilidad |
| --- | --- |
| [Pagina_web/index.html](Pagina_web/index.html) | Menú, bienvenida, formulario, descargas y orden de los scripts. |
| [Pagina_web/styles/index.css](Pagina_web/styles/index.css) | Colores, espaciado, gráficos y adaptación a pantallas pequeñas. |
| [js/app.js](js/app.js) | Formulario, cursos en memoria, navegación y selección del grupo activo. |
| [js/notas.js](js/notas.js) | `leerNotas()` valida la primera hoja y genera un registro por estudiante. |
| [js/interfaz.js](js/interfaz.js) | Formato de números, nombres, enlaces, barras y medias por componente. |
| [js/recomendaciones.js](js/recomendaciones.js) | Umbrales, actividades, criterios y recomendaciones. |
| [js/resumen.js](js/resumen.js) | Indicadores, componentes, tres primeros puestos y recomendaciones destacadas. |
| [js/estudiantes.js](js/estudiantes.js) | Búsqueda, filtros, paginación, ficha y foto opcional. |
| [js/estadisticas.js](js/estadisticas.js) | Gráficos de aprobación, distribución, componentes y promedios. |
| [tests/notas.cjs](tests/notas.cjs) y [tests/recomendaciones.cjs](tests/recomendaciones.cjs) | Pruebas locales de lectura, validación, reglas y generación de contenido. |

Los archivos HTML antiguos redirigen al inicio. Los estilos de las secciones se reunieron en index.css. La lógica que antes estaba en calificaciones.js y detalle_est.js se reparte entre resumen.js, estudiantes.js y las funciones compartidas. Los scripts se cargan en el orden del HTML y comparten funciones. app.js va al final porque inicia la navegación.

## Cómo se calculan las notas

Cada registro contiene `nombre`, `fila`, `puntos` y `promedio`. El orden interno de puntos es Gestión Práctica, Gestión Formativa y Examen. Las columnas se identifican por encabezado, por lo que se pueden reordenar en Excel. El promedio es la suma de las tres notas dividida para tres. Se ignora la columna Promedio de libros anteriores.

El primer renglón debe tener Nombres y Apellidos, Gestión Práctica, Gestión Formativa y Examen. Se aceptan notas de 0 a 10. Las fórmulas necesitan resultados guardados por Excel. Se admite un parcial por archivo, hasta 5 MB, 5000 estudiantes y 50 columnas.

## Cómo ajustar las recomendaciones

En recomendaciones.js, `APROBACION` vale 7 y `FORTALEZA` vale 8. La primera cifra viene del sistema original. La segunda es una referencia orientativa para las sugerencias. Los cálculos usan las notas sin redondear.

- `nivel()` clasifica cada componente como Reforzar, Consolidar o Fortaleza.
- `sugerenciaCurso()` combina la media con el número de notas inferiores a 7. Una media alta puede coexistir con estudiantes que requieren apoyo individual.
- `consejo()` considera el promedio individual y todas las notas inferiores a 7. Si todas alcanzan el mínimo, revisa las más bajas, incluidos empates. Si todas llegan a 8, propone un reto opcional.
- `actividades` contiene una propuesta por componente. Puedes editar los textos sin modificar el cálculo de notas. `criterios()` explica las reglas en la interfaz.

Son reglas programadas. Las calificaciones por sí solas no identifican las causas de una dificultad.

## Verificación y distribución

Desde la raíz, con Node.js, ejecuta las pruebas independientes del navegador.

```sh
node tests/notas.cjs
node tests/recomendaciones.cjs
```

Para publicar conserva la carpeta js y, dentro de Pagina_web, index.html, styles/index.css, plantilla.xlsx y prueba.xlsx. Excluye las carpetas excel e images para evitar publicar notas o fotos originales.

[xlsx.full.min.js](js/xlsx.full.min.js) es la biblioteca externa SheetJS Community Edition 0.20.3, distribuida bajo [Apache 2.0](js/xlsx.LICENSE.txt). Su código viene comprimido. Para modificar la lectura de notas edita notas.js.