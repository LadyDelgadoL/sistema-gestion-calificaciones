const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const XLSX = require('../js/xlsx.full.min.js')

// Ejecuta los scripts de la interfaz en el mismo orden que index.html.
const html = fs.readFileSync('Pagina_web/index.html', 'utf8')
const scripts = [...html.matchAll(/<script src="\.\.\/(js\/[\w.]+)"/g)]
const contexto = vm.createContext({ XLSX })
for (const [, ruta] of scripts) {
  if (ruta === 'js/app.js' || ruta === 'js/xlsx.full.min.js') continue
  vm.runInContext(fs.readFileSync(ruta, 'utf8'), contexto, { filename: ruta })
}
const {
  nivel,
  consejo,
  sugerenciaCurso,
  leerNotas,
  resumen,
  mediasDe,
  estadisticas,
  tablaEstudiantes,
} = contexto

assert.equal(nivel(6.99), 'Reforzar')
assert.equal(nivel(7), 'Consolidar')
assert.equal(nivel(7.99), 'Consolidar')
assert.equal(nivel(8), 'Fortaleza')

const empate = consejo({ puntos: [6, 6, 9], promedio: 7 })
assert.match(empate, /Gestión Práctica/)
assert.match(empate, /Gestión Formativa/)
assert.doesNotMatch(empate, /recuperación/)
assert.match(consejo({ puntos: [8, 9, 10], promedio: 9 }), /Fortaleza/)
assert.match(sugerenciaCurso('Examen', 7.5, 0), /Todo el grupo alcanza/)
assert.match(sugerenciaCurso('Examen', 8.5, 1), /apoyo puntual/)

const notas = leerNotas(fs.readFileSync('Pagina_web/prueba.xlsx'))
assert.equal(notas.length, 12)
const ranking = [...notas].sort((a, b) => b.promedio - a.promedio)
const medias = mediasDe(notas)
const pasan = notas.filter((e) => e.promedio >= 7).length
const porcentaje = ((100 * pasan) / notas.length).toFixed(1)
const resultado = resumen(notas, ranking, medias, pasan, porcentaje)
assert.match(resultado, /Recomendaciones del curso/)
assert.match(resultado, /Promedio más bajo · 5.00/)
assert.match(tablaEstudiantes(notas, notas.length), /Estudiante 01/)
assert.match(estadisticas(ranking, medias, pasan, porcentaje), /Promedios individuales/)
console.log('Reglas, empates, Excel de prueba y vistas correctos')
