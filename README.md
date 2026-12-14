# GradeU

GradeU es una aplicación web para docentes que trabajan con calificaciones en Excel. A partir de las notas de un parcial, puedes consultar el promedio del curso, comparar los resultados de cada estudiante con los del grupo y ver qué componentes conviene reforzar.

Desarrollé esta versión con HTML, CSS y JavaScript. Para leer los archivos de Excel utilicé [SheetJS](js/xlsx.full.min.js).

## Cómo probar GradeU

1. En GitHub, selecciona **Code → Download ZIP** y descomprime el archivo.
2. Abre `Pagina_web/index.html` en tu navegador. Puedes usar GradeU sin conexión y sin instalar nada.
3. En **Importar**, escribe la materia, el curso o paralelo y el parcial.
4. Selecciona `Pagina_web/prueba.xlsx` y pulsa **Cargar archivo**. El archivo incluye las notas de 12 estudiantes ficticios.

Al terminar la carga se abre **Resumen**. Ahí encontrarás el promedio general, los tres mejores promedios y las recomendaciones para el curso. En **Estudiantes** puedes buscar a alguien por nombre y abrir su ficha. En **Estadísticas**, pasa el cursor por los gráficos para consultar los valores o selecciona una barra individual para ir a la ficha de ese estudiante.

**Las notas y las fotos solo se conservan mientras la pestaña siga abierta.** Si recargas la página o la cierras, tendrás que volver a importar los archivos.

## Cómo usar tus propias notas

Descarga la [plantilla de Excel](Pagina_web/plantilla.xlsx) desde **Importar**. Usa un archivo por parcial y completa la primera hoja con un estudiante por fila.

| Nombres y Apellidos | Gestión Práctica | Gestión Formativa | Examen |
| --- | ---: | ---: | ---: |
| Ana Pérez | 6 | 9 | 9 |

Las tres notas van de 0 a 10 y tienen el mismo peso. GradeU calcula el promedio, así que puedes omitir esa columna. Si dejas un campo incompleto, la aplicación te indica qué filas del Excel debes revisar.

Puedes cargar varios grupos en una misma sesión. Si la materia, el paralelo y el parcial coinciden con los de un archivo anterior, GradeU te preguntará si quieres reemplazarlo.

Se admiten archivos `.xlsx` de hasta 5 MB, con un máximo de 5000 estudiantes y 50 columnas.

## Cómo se generan las recomendaciones

En el ejemplo de la tabla, Ana tiene un promedio de 8 y aprueba el parcial. Aun así, su ficha sugiere reforzar Gestión Práctica porque obtuvo un 6 en ese componente.

GradeU aplica las siguientes reglas a cada componente, tanto en la ficha individual como en el resumen del curso.

| Nota o promedio del componente | Recomendación |
| --- | --- |
| Menos de 7 | Reforzar |
| Desde 7 hasta menos de 8 | Consolidar |
| De 8 a 10 | Fortaleza |

El mínimo para aprobar el parcial es 7. Los cálculos se hacen antes de redondear las notas. En el resumen también se cuenta cuántos estudiantes quedaron por debajo del mínimo en cada componente.

## Código y pruebas

El menú y el formulario están en [index.html](Pagina_web/index.html). Los estilos se encuentran en [index.css](Pagina_web/styles/index.css).

| Archivo | Función |
| --- | --- |
| [app.js](js/app.js) | Gestiona la navegación y los archivos cargados. |
| [notas.js](js/notas.js) | Lee el Excel, valida las filas y calcula los promedios. |
| [interfaz.js](js/interfaz.js) | Da formato a los datos y genera elementos compartidos entre las vistas. |
| [recomendaciones.js](js/recomendaciones.js) | Define los criterios y las actividades sugeridas. |
| [resumen.js](js/resumen.js) | Muestra los resultados del curso. |
| [estudiantes.js](js/estudiantes.js) | Gestiona la búsqueda, los filtros y las fichas individuales. |
| [estadisticas.js](js/estadisticas.js) | Genera los gráficos interactivos. |

## Licencia

GradeU se distribuye bajo la [licencia MIT](LICENSE). SheetJS Community Edition 0.20.3 se incluye bajo la [licencia Apache 2.0](js/xlsx.LICENSE.txt).