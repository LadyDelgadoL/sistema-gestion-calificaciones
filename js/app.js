const cursos = []
let activo = 0

$('importar').onsubmit = async (event) => {
  event.preventDefault()
  const archivo = $('excel').files[0]
  const materia = $('materia').value.trim()
  const curso = $('curso').value.trim()
  const parcial = Number($('parcial').value)
  const boton = event.submitter || $('importar').querySelector('button')
  boton.disabled = true
  $('error').textContent = ''
  try {
    if (!materia) throw Error('Escribe el nombre de la materia.')
    if (!/\.xlsx$/i.test(archivo.name) || archivo.size > 5 * 1024 * 1024)
      throw Error('Elige un .xlsx de hasta 5 MB.')
    const buffer = await archivo.arrayBuffer()
    if (new DataView(buffer).getUint16(0) !== 0x504b)
      throw Error('Guarda el libro en formato .xlsx.')
    const notas = leerNotas(buffer)
    const anterior = cursos.findIndex(
      (c) =>
        normalizar(c.materia) === normalizar(materia) &&
        normalizar(c.curso) === normalizar(curso) &&
        c.parcial === parcial,
    )
    if (anterior >= 0 && !confirm('¿Reemplazar las notas de esta materia, curso y parcial?'))
      return
    activo = anterior >= 0 ? anterior : cursos.length
    cursos[activo]?.notas.forEach(liberarFoto)
    cursos[activo] = { materia, curso, parcial, notas }
    reiniciarLista()
    $('materias').replaceChildren(
      ...[...new Set(cursos.map((c) => c.materia))].map((m) => new Option(m, m)),
    )
    $('excel').value = ''
    location.hash = 'resumen'
    mostrar()
  } catch (e) {
    $('error').textContent =
      /^(Revisa|Fila|Falta|Usa|La primera|Agrega|Escribe|Elige|Guarda)/.test(e.message)
        ? e.message
        : 'No se pudo leer el archivo. Prueba con la plantilla sin contraseña.'
  } finally {
    boton.disabled = false
  }
}

function mostrar() {
  let [ruta, fila] = location.hash.slice(1).split('/')
  if (ruta === 'detalle') ruta = 'estudiantes'
  const nombres = {
    inicio: 'Inicio',
    importar: 'Importar',
    estudiantes: 'Estudiantes',
    resumen: 'Resumen del curso',
    estadisticas: 'Estadísticas',
  }
  if (!Object.hasOwn(nombres, ruta)) ruta = 'inicio'
  document.title = 'GradeU · ' + nombres[ruta]
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.hash === '#' + ruta) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  $('bienvenida').hidden = ruta !== 'inicio'
  $('carga').hidden = ruta !== 'importar'
  $('vista').replaceChildren()
  $('cursos').replaceChildren()
  if (ruta === 'inicio') return

  if (ruta === 'importar') {
    mostrarArchivos()
  } else if (!cursos.length) {
    $('vista').innerHTML = `
      <h1>${nombres[ruta]}</h1>
      <article class="panel">
        <h2>Aún no hay calificaciones</h2>
        <p>Importa un Excel para consultar los resultados de tu curso.</p>
        <a class="btn" href="#importar">Ir a Importar →</a>
      </article>`
  } else {
    mostrarSelector(nombres[ruta], ruta)
    mostrarAnalisis(ruta, Number(fila))
  }

  if (cursos.length) {
    agregarBotonBorrar(ruta === 'importar' ? $('archivos') : $('vista'))
  }
}

function mostrarArchivos() {
  const lista = cursos.map(
    (curso, indice) => `
    <div class="linea">
      ${escapar(titulo(curso))} · ${curso.notas.length} estudiantes
      <button data-id="${indice}">Ver análisis →</button>
    </div>`,
  )

  $('archivos').innerHTML = panel(
    'Archivos cargados',
    lista.join('') || 'Todavía no has importado archivos.',
  )

  for (const boton of $('archivos').querySelectorAll('button')) {
    boton.onclick = () => {
      activo = Number(boton.dataset.id)
      reiniciarLista()
      location.hash = 'resumen'
    }
  }
}

function mostrarSelector(encabezado, ruta) {
  $('cursos').innerHTML = `
    <div class="linea">
      <h1>${encabezado}</h1>
      <select aria-label="Materia, curso y parcial" id="grupo"></select>
    </div>`

  cursos.forEach((curso, indice) => {
    $('grupo').add(new Option(titulo(curso), indice, false, indice === activo))
  })

  $('grupo').onchange = (event) => {
    activo = Number(event.target.value)
    reiniciarLista()
    // La fila seleccionada en un curso puede pertenecer a otra persona en el siguiente.
    history.replaceState(null, '', '#' + ruta)
    mostrar()
  }
}

function mostrarAnalisis(ruta, fila) {
  const { notas } = cursos[activo]
  const medias = mediasDe(notas)
  if (ruta === 'estudiantes') {
    estudiantes(notas, medias, fila)
    return
  }

  const ranking = [...notas].sort((a, b) => b.promedio - a.promedio)
  const pasan = notas.filter((e) => e.promedio >= APROBACION).length
  const porcentaje = ((pasan / notas.length) * 100).toFixed(1)
  $('vista').innerHTML =
    ruta === 'resumen'
      ? resumen(notas, ranking, medias, pasan, porcentaje)
      : estadisticas(ranking, medias, pasan, porcentaje)
}

function agregarBotonBorrar(destino) {
  const borrar = document.createElement('button')
  borrar.className = 'simple'
  borrar.textContent = 'Borrar datos de la sesión'
  borrar.onclick = () => {
    if (confirm('¿Borrar todas las notas y fotos importadas?')) location.reload()
  }
  destino.append(borrar)
}

function mostrarValorBarra(event) {
  if (event.target.matches('.individuales a')) {
    $('valor').textContent = event.target.getAttribute('aria-label')
  }
}

$('vista').onmouseover = mostrarValorBarra
$('vista').onfocusin = mostrarValorBarra

window.addEventListener('hashchange', () => {
  mostrar()
  if (location.hash.startsWith('#detalle/')) $('ficha')?.scrollIntoView({ block: 'nearest' })
  else window.scrollTo(0, 0)
})
mostrar()
