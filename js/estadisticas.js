function histograma(ranking) {
  // Cada intervalo incluye su límite inferior. El último incluye también el 10.
  const intervalos = Array(10).fill(0)
  for (const estudiante of ranking) {
    const indice = Math.min(9, Math.floor(estudiante.promedio))
    intervalos[indice]++
  }

  const maximo = Math.max(...intervalos)
  const columnas = intervalos.map((cantidad, indice) => {
    const altura = (125 * cantidad) / maximo
    return `
      <div>
        <b>${cantidad}</b>
        <div style="height:${altura}px"></div>
        ${indice}
      </div>`
  })

  return `
    <div class="hist">${columnas.join('')}</div>
    Estudiantes por intervalo de un punto. El 9 incluye hasta 10.`
}

function graficoIndividual(ranking) {
  const columnas = ranking.map((estudiante) => {
    const nombre = escapar(estudiante.nombre).replaceAll('"', '&quot;')
    return `
      <a class="${estado(estudiante.promedio)}"
         href="#detalle/${estudiante.fila}"
         style="height:${estudiante.promedio * 10}%"
         aria-label="${nombre} · ${numero(estudiante.promedio)}"></a>`
  })

  return `
    <b class="ok">● Aprobado</b>
    <b class="bajo">● Bajo ${APROBACION}</b> · Línea de aprobación en ${APROBACION}
    <p id="valor">Selecciona una barra para ver la ficha.</p>
    <div class="scroll">
      <div class="individuales">${columnas.join('')}</div>
    </div>`
}

function estadisticas(ranking, medias, pasan, porcentaje) {
  const mejores = ranking.slice(0, 5)
  const nombres = mejores.map((e) => e.nombre)
  const promedios = mejores.map((e) => e.promedio)
  const aprobacion = `
    <div class="anillo" style="--valor:${porcentaje}%">
      <strong>${porcentaje}%</strong>
    </div>
    <p>${pasan} aprobados · ${ranking.length - pasan} bajo ${APROBACION}</p>`

  return `
    <div class="grid">
      ${panel('Aprobación', aprobacion)}
      ${panel('Distribución de promedios', histograma(ranking))}
      ${panel('Promedio por componente', barras(areas, medias) + 'Escala de 0 a 10')}
      ${panel('Mejores promedios', barras(nombres, promedios))}
    </div>
    ${panel('Promedios individuales', graficoIndividual(ranking))}`
}
