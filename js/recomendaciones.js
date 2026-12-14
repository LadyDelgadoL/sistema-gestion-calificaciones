// Estos umbrales se aplican antes de redondear las notas para mostrarlas.
const APROBACION = 7
const FORTALEZA = 8

// Las acciones se asocian al encabezado, no a la posición en el archivo.
const actividades = {
  'Gestión Práctica': 'Revisar un ejercicio paso a paso y resolver otro similar.',
  'Gestión Formativa': 'Revisar una tarea con su rúbrica y corregir un criterio pendiente.',
  Examen: 'Identificar una pregunta fallada y practicar otra del mismo tema.',
}

function nivel(nota) {
  if (nota < APROBACION) return 'Reforzar'
  if (nota < FORTALEZA) return 'Consolidar'
  return 'Fortaleza'
}

function criterios() {
  return `
 <details class="criterios">
   <summary>¿Cómo se eligen las recomendaciones?</summary>
   <p>Las tres notas pesan lo mismo. Se aprueba con un promedio de ${APROBACION} o más. Los cálculos usan las notas sin redondear.</p>
   <ul>
     <li><b>Reforzar</b> · Menos de ${APROBACION}. Revisar el trabajo y practicar.</li>
     <li><b>Consolidar</b> · Desde ${APROBACION} hasta menos de ${FORTALEZA}. Verificar lo aprendido con una actividad breve.</li>
     <li><b>Fortaleza</b> · Desde ${FORTALEZA}. Proponer una actividad de ampliación opcional.</li>
   </ul>
   <p>En el resumen se usa la media de cada componente y se cuenta cuántas notas quedan bajo el mínimo. En cada ficha se revisan todas las notas bajo el mínimo. Si ninguna queda por debajo, se considera la más baja y sus empates.</p>
   <p>Son orientaciones basadas en notas. Revisa las actividades antes de decidir qué dificultades existen.</p>
 </details>`
}

function sugerenciaCurso(area, promedio, cantidadBaja) {
  if (!cantidadBaja) {
    return promedio >= FORTALEZA
      ? 'Todo el grupo alcanza el mínimo. Puedes proponer un reto opcional.'
      : 'Todo el grupo alcanza el mínimo. Comprueba el aprendizaje con una actividad breve.'
  }
  const alcance =
    promedio < APROBACION
      ? 'Revisa con el grupo qué contenidos necesitan más práctica.'
      : 'Ofrece apoyo puntual a quienes están por debajo del mínimo.'
  return (
    alcance +
    ' Una opción para ' +
    area.toLowerCase() +
    ' es ' +
    actividades[area].toLowerCase()
  )
}

function consejo(estudiante) {
  const minimo = Math.min(...estudiante.puntos)
  if (minimo >= FORTALEZA) {
    return (
      'Fortaleza en los tres componentes. Todas las notas son de ' +
      FORTALEZA +
      ' o más. Puedes ofrecer un reto opcional.'
    )
  }

  const notas = areas.map((area, i) => ({ area, nota: estudiante.puntos[i] }))
  const seleccion = notas.filter(({ nota }) =>
    minimo < APROBACION ? nota < APROBACION : nota === minimo,
  )
  const motivo =
    estudiante.promedio < APROBACION
      ? 'El promedio está por debajo del mínimo. Acuerden una meta de recuperación.'
      : minimo < APROBACION
        ? 'El promedio alcanza el mínimo, pero hay componentes por debajo de él.'
        : 'Todas las notas alcanzan el mínimo. Verifica lo aprendido en los componentes de menor nota.'

  const propuestas = seleccion.map(({ area, nota }) => {
    const actividad =
      nota < APROBACION ? actividades[area] : 'Comprobar lo aprendido con una actividad breve.'
    return `<li><b>${nivel(nota)} · ${area} (${numero(nota)})</b> — ${actividad}</li>`
  })
  return `${motivo}<ul>${propuestas.join('')}</ul>`
}
