let filtro, paginaLista, consulta
function reiniciarLista() {
  filtro = 'Todos'
  paginaLista = 0
  consulta = ''
}
reiniciarLista()

function liberarFoto(e) {
  if (e.foto) URL.revokeObjectURL(e.foto)
  delete e.foto
}
function avatar(e) {
  const iniciales = e.nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
  return e.foto
    ? `<img class="avatar" alt="" src="${e.foto}">`
    : '<span class="avatar">' + escapar(iniciales) + '</span>'
}

function tablaEstudiantes(visibles, total) {
  const filas = visibles.map((e) => {
    const celdas = e.puntos.map((nota) => `<td>${numero(nota)}</td>`)
    return `
      <tr>
        <td>${e.numero}</td>
        <td>${avatar(e)}${enlace(e)}</td>
        ${celdas.join('')}
        <td><b class="${estado(e.promedio)}">${numero(e.promedio)}</b></td>
      </tr>`
  })

  return `
    <div class="tabla">
      <table>
        <thead>
          <tr>
            <th aria-label="Número de estudiante">#</th>
            <th>Estudiante</th>
            <th>Práctica</th>
            <th>Formativa</th>
            <th>Examen</th>
            <th>Promedio</th>
          </tr>
        </thead>
        <tbody>${filas.join('')}</tbody>
      </table>
    </div>
    <div class="linea">
      <button class="simple" id="prev">← Anterior</button>
      ${paginaLista + 1} / ${Math.ceil(total / 10)}
      <button class="simple" id="next">Siguiente →</button>
    </div>`
}

function estudiantes(notas, medias, fila) {
  const seleccion = notas.find((e) => e.fila === fila)
  $('vista').innerHTML = `
    <div class="directorio">
      <section>
        <input id="buscar" type="search" aria-label="Buscar estudiante" placeholder="Buscar por nombre…">
        <div class="linea" id="filtros"></div>
        <div id="lista"></div>
      </section>
      <article class="panel" id="ficha"></article>
    </div>`
  $('buscar').value = consulta
  $('buscar').oninput = () => {
    consulta = $('buscar').value
    paginaLista = 0
    listar()
  }
  const filtros = {
    Todos: () => true,
    'Necesitan apoyo': (e) => e.promedio < APROBACION,
    Aprobados: (e) => e.promedio >= APROBACION,
  }
  function listar() {
    $('filtros').replaceChildren()
    for (const [nombre, acepta] of Object.entries(filtros)) {
      const btn = document.createElement('button')
      btn.textContent = nombre + ' (' + notas.filter(acepta).length + ')'
      btn.setAttribute('aria-pressed', nombre === filtro)
      btn.onclick = () => {
        filtro = nombre
        paginaLista = 0
        listar()
      }
      $('filtros').append(btn)
    }
    const lista = notas
      .filter(filtros[filtro])
      .filter((e) => normalizar(e.nombre).includes(normalizar(consulta)))
    const visibles = lista.slice(paginaLista * 10, paginaLista * 10 + 10)
    $('lista').innerHTML = lista.length
      ? tablaEstudiantes(visibles, lista.length)
      : '<p>Sin coincidencias.</p>'

    if (lista.length) {
      $('prev').disabled = !paginaLista
      $('next').disabled = (paginaLista + 1) * 10 >= lista.length
      $('prev').onclick = () => {
        paginaLista--
        listar()
      }
      $('next').onclick = () => {
        paginaLista++
        listar()
      }
    }
    ficha(seleccion && (primera || visibles.includes(seleccion)) ? seleccion : visibles[0])
    primera = false
  }
  function ficha(e) {
    $('ficha').hidden = !e
    if (!e) return
    $('ficha').innerHTML =
      `${avatar(e)}<h2>${escapar(e.nombre)}</h2>#${e.numero} · <b class="${estado(e.promedio)}">${e.promedio < APROBACION ? 'Bajo el mínimo de ' + APROBACION : 'Aprobado'}</b>
      <label class="foto">${e.foto ? 'Cambiar' : 'Agregar'} foto<input id="foto" type="file" accept="image/png,image/jpeg,image/webp">
        </label>
      ${e.foto ? '<button class="simple" id="quitar">Quitar foto</button>' : ''}
      <p>
        <strong>${numero(e.promedio)}</strong> / 10 · Curso ${numero(media(medias))}</p>
      ${areas.map((a, i) => barras([a], [e.puntos[i]]) + 'Curso · ' + numero(medias[i])).join('')}
      <div class="bloque">
        <h3>Recomendación individual</h3>${consejo(e)}</div>
      ${criterios()}`
    const cambiar = (archivo) => {
      liberarFoto(e)
      if (archivo) e.foto = URL.createObjectURL(archivo)
      listar()
      ficha(e)
    }
    if (e.foto) $('quitar').onclick = () => cambiar()
    $('foto').onchange = (event) => {
      const archivo = event.target.files[0]
      if (!archivo) return
      if (
        !['image/png', 'image/jpeg', 'image/webp'].includes(archivo.type) ||
        archivo.size > 3 * 1024 * 1024
      )
        return alert('Usa una imagen JPG, PNG o WebP de hasta 3 MB.')
      cambiar(archivo)
    }
  }
  let primera = true
  listar()
}
