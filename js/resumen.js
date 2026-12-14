function indicadoresCurso(notas, mejores, pasan, porcentaje) {
  const pendientes = notas.length - pasan
  const indicadores = [
    ['Promedio general', numero(media(notas.map((e) => e.promedio))), 'sobre 10'],
    ['Aprobación', porcentaje + '%', pasan + ' de ' + notas.length + ' estudiantes'],
    [
      'Necesitan atención',
      pendientes,
      `estudiante${pendientes === 1 ? '' : 's'} con promedio inferior a ${APROBACION}`,
    ],
    ['Promedio más alto', numero(mejores[0].promedio), mejores.map(enlace).join(', ')],
  ]
  return indicadores
    .map(
      ([titulo, valor, detalle]) => `
   <div class="panel">
     ${titulo}
     <strong>${valor}</strong>
     ${detalle}
   </div>
 `,
    )
    .join('')
}

function componentesCurso(notas, medias) {
  return areas
    .map((area, i) => {
      const promedio = medias[i]
      const cantidad = notas.filter((e) => e.puntos[i] < APROBACION).length
      const color = promedio >= FORTALEZA ? 'verde' : promedio < APROBACION ? 'naranja' : ''
      return `
     <div class="bloque ${color}">
       <b>${nivel(promedio)}</b>
       <h3>${area}</h3>
       <p>Promedio del curso: <b>${numero(promedio)} / 10</b></p>
       <p>${cantidad} de ${notas.length} ${notas.length === 1 ? 'estudiante' : 'estudiantes'} con nota inferior a ${APROBACION}.</p>
       ${sugerenciaCurso(area, promedio, cantidad)}
     </div>`
    })
    .join('')
}

function primerosPuestos(ranking) {
  return ranking
    .slice(0, 3)
    .map((e) => {
      const lugar = ranking.findIndex((x) => x.promedio === e.promedio) + 1
      const [practica, formativa, examen] = e.puntos.map(numero)
      return `
     <div class="puesto">
       <b>${lugar}º</b>
       <div>
         ${enlace(e)}
         <div>Práctica ${practica} · Formativa ${formativa} · Examen ${examen}</div>
       </div>
       <b>${numero(e.promedio)}</b>
     </div>`
    })
    .join('')
}

function recomendacionesDestacadas(titulo, lista) {
  const fichas = lista.map((e) => `<div>${enlace(e)}<div>${consejo(e)}</div></div>`)
  return `<h3>${titulo} · ${numero(lista[0].promedio)}</h3>${fichas.join('')}`
}

function resumen(notas, ranking, medias, pasan, porcentaje) {
  const max = ranking[0].promedio
  const min = ranking.at(-1).promedio
  const mejores = ranking.filter((e) => e.promedio === max)
  const bajos = ranking.filter((e) => e.promedio === min)
  const destacados =
    min === max
      ? recomendacionesDestacadas('Promedio común', mejores)
      : recomendacionesDestacadas('Promedio más bajo', bajos) +
        recomendacionesDestacadas('Promedio más alto', mejores)

  return `
   <div class="cuatro">${indicadoresCurso(notas, mejores, pasan, porcentaje)}</div>
   <article class="panel">
     <h2>Recomendaciones del curso por componente</h2>
     <div class="tres">${componentesCurso(notas, medias)}</div>
   </article>
   <div class="grid">
     ${panel('Tres mejores promedios', primerosPuestos(ranking))}
     <article class="panel">
       <h2>Recomendaciones por estudiante</h2>
       ${destacados}
       <a href="#estudiantes">Consultar todas las fichas →</a>
     </article>
   </div>`
}
