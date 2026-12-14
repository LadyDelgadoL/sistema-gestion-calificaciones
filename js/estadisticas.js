function histograma(ranking) {
  // Cada intervalo incluye su límite inferior. El último incluye también el 10.
  const intervalos = Array(10).fill(0)
  for (const estudiante of ranking) {
    const indice = Math.min(9, Math.floor(estudiante.promedio))
    intervalos[indice]++
  }

  const maximo = Math.max(...intervalos)
  const columnas = intervalos.map((cantidad, indice) => {
    const rango = indice === 9 ? 'De 9 a 10' : `De ${indice} a menos de ${indice + 1}`
    const altura = (125 * cantidad) / maximo
    return `
      <div tabindex="0" role="img" data-grafico
           aria-label="${rango} · ${cantidad} ${cantidad === 1 ? 'estudiante' : 'estudiantes'}">
        <b>${cantidad}</b>
        <div style="height:${altura}px"></div>
        ${indice}
      </div>`
  })

  return `
    <b class="eje-y">Número de estudiantes</b>
    <div class="hist">${columnas.join('')}</div>
    <b class="eje-x">Promedio del estudiante (sobre 10)</b>
    Cada barra empieza en la nota indicada y termina antes de la siguiente. La última incluye el 10.`
}

function graficoIndividual(ranking) {
  const columnas = ranking.map((estudiante) => {
    const nombre = escapar(estudiante.nombre).replaceAll('"', '&quot;')
    return `
      <a data-grafico class="${estado(estudiante.promedio)}"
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
  const total = ranking.length
  const noPasan = total - pasan
  const aprobados = `${pasan} ${pasan === 1 ? 'estudiante aprobó' : 'estudiantes aprobaron'}`
  const pendientes = `${noPasan} ${noPasan === 1 ? 'estudiante obtuvo' : 'estudiantes obtuvieron'} un promedio inferior a ${APROBACION}`
  const aprobacion = `
    <div class="anillo" style="--valor:${porcentaje}%" tabindex="0" role="img" data-grafico
         aria-label="${porcentaje}% de aprobación · ${pasan} con promedio de ${APROBACION} o más · ${noPasan} con promedio inferior a ${APROBACION}">
      <strong>${porcentaje}%</strong>
    </div>
    <p><b class="ok">●</b> ${aprobados} con un promedio de ${APROBACION} o más.</p>
    <p><b class="bajo">●</b> ${pendientes}.</p>`

  return `
    <div class="grid">
      ${panel('Aprobados', aprobacion)}
      ${panel('Distribución de promedios', histograma(ranking))}
      ${panel('Promedio por componente', barras(areas, medias) + 'Escala de 0 a 10')}
      ${panel('Mejores promedios', barras(nombres, promedios))}
    </div>
    ${panel('Promedios individuales', graficoIndividual(ranking))}`
}

// El cuadro flotante queda fuera del área desplazable de las barras.
function activarDatosGraficos(vista) {
  const cuadro = $('dato-grafico')

  function mostrarDato(event) {
    const grafico = event.target.closest('[data-grafico]')
    cuadro.hidden = !grafico
    if (!grafico) return

    cuadro.textContent = grafico.getAttribute('aria-label')
    if (grafico.matches('.individuales a')) $('valor').textContent = cuadro.textContent

    const teclado = event.type === 'focusin'
    const rect = grafico.getBoundingClientRect()
    const x = teclado ? rect.left : event.clientX
    const y = teclado ? rect.top : event.clientY
    const izquierda = Math.min(x + 12, window.innerWidth - cuadro.offsetWidth - 8)
    const arriba = y - cuadro.offsetHeight - 12
    cuadro.style.left = Math.max(8, izquierda) + 'px'
    cuadro.style.top = (arriba < 0 ? y + 14 : arriba) + 'px'
  }

  function ocultarDato() {
    cuadro.hidden = true
  }

  vista.addEventListener('pointermove', mostrarDato)
  vista.addEventListener('pointerleave', ocultarDato)
  vista.addEventListener('focusin', mostrarDato)
  vista.addEventListener('focusout', ocultarDato)
  window.addEventListener('scroll', ocultarDato, true)
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') ocultarDato()
  })
}
