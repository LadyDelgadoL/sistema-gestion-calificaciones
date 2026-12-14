const $ = (id) => document.getElementById(id)
const escapar = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const numero = (n) => n.toFixed(2)
const areas = columnas.slice(1)
const titulo = (c) => [c.materia, c.curso, 'Parcial ' + c.parcial].filter(Boolean).join(' · ')
const panel = (titulo, contenido) =>
  `<article class="panel"><h2>${titulo}</h2>${contenido}</article>`
const enlace = (e) => `<a href="#detalle/${e.fila}">${escapar(e.nombre)}</a>`
function mediasDe(notas) {
  return areas.map((_, i) => media(notas.map((e) => e.puntos[i])))
}
const estado = (n) => (n < APROBACION ? 'bajo' : 'ok')

function barras(etiquetas, valores) {
  return etiquetas
    .map((etiqueta, indice) => {
      const valor = valores[indice]
      return `
     <div class="barra" tabindex="0" role="img" data-grafico
          aria-label="${escapar(etiqueta).replaceAll('"', '&quot;')} · ${numero(valor)} de 10">
       <span>${escapar(etiqueta)}</span>
       <b>${numero(valor)}</b>
       <div><div style="width:${valor * 10}%"></div></div>
     </div>`
    })
    .join('')
}
