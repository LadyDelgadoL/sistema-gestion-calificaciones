const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const XLSX = require('../js/xlsx.full.min.js')
const leer = vm.runInNewContext(fs.readFileSync('js/notas.js', 'utf8') + '\nleerNotas', {
  XLSX,
})
const libro = XLSX.read(fs.readFileSync('Pagina_web/plantilla.xlsx'))
const hoja = libro.Sheets.Notas
const cargar = () => leer(XLSX.write(libro, { type: 'buffer', bookType: 'xlsx' }))
assert.throws(cargar, /Agrega/)
XLSX.utils.sheet_add_aoa(
  hoja,
  [
    ['Ana', 0, 10, '8,5'],
    ['Ana', 7, 7, 7],
  ],
  { origin: 'A2' },
)
assert.equal(cargar()[0].promedio, 18.5 / 3)
assert.equal(cargar()[1].fila, 3)
for (const valor of [-1, 11, true, 'abc']) {
  XLSX.utils.sheet_add_aoa(hoja, [[valor]], { origin: 'C3' })
  assert.throws(cargar, /Fila 3/)
}
XLSX.utils.sheet_add_aoa(hoja, [['']], { origin: 'C3' })
assert.throws(cargar, /Campos incompletos en la fila 3\./)
XLSX.utils.sheet_add_aoa(
  hoja,
  [
    ['  ', 7, 7, 7],
    ['Luis', 8, 0, 7],
    ['Eva', 8, 9],
  ],
  { origin: 'A4' },
)
assert.throws(cargar, /Campos incompletos en las filas 3 a 4 y la fila 6\./)
delete hoja.A1
assert.throws(cargar, /Revisa/)
console.log('Plantilla y validaciones correctas')
