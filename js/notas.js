const columnas = ['Nombres y Apellidos', 'Gestión Práctica', 'Gestión Formativa', 'Examen']
const normalizar = (texto) =>
  String(texto)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
const media = (valores) => valores.reduce((s, n) => s + n, 0) / valores.length

function leerNotas(buffer) {
  const libro = XLSX.read(buffer, { sheets: 0, cellDates: true, sheetRows: 5002 })
  const hoja = libro.Sheets[libro.SheetNames[0]]
  if (!hoja?.['!ref']) throw Error('La primera hoja está vacía.')
  const rango = XLSX.utils.decode_range(hoja['!fullref'] || hoja['!ref'])
  if (rango.e.r > 5000 || rango.e.c > 49)
    throw Error('Usa hasta 5000 estudiantes y 50 columnas.')
  const filas = XLSX.utils.sheet_to_json(hoja, { header: 1, range: 0, blankrows: true })
  const cabecera = filas.shift().map(normalizar)
  const indices = columnas.map((nombre) => {
    const clave = normalizar(nombre)
    const i = cabecera.indexOf(clave)
    if (i < 0 || i !== cabecera.lastIndexOf(clave))
      throw Error('Revisa la columna «' + nombre + '» en la fila 1. Debe aparecer una vez.')
    return i
  })
  const notas = []
  filas.forEach((fila, i) => {
    if (!fila.some((v) => v != null && String(v).trim())) return
    const [nombre, ...valores] = indices.map((j) => fila[j])
    if (typeof nombre !== 'string' || !nombre.trim())
      throw Error('Falta el nombre en la fila ' + (i + 2))
    const puntos = valores.map((v, j) => {
      const n =
        typeof v === 'string' && /^\d+([.,]\d+)?$/.test(v.trim())
          ? Number(v.replace(',', '.'))
          : v
      if (!Number.isFinite(n) || n < 0 || n > 10)
        throw Error(
          'Fila ' + (i + 2) + ' · ' + columnas[j + 1] + ' debe ser un número de 0 a 10.',
        )
      return n
    })
    notas.push({ nombre: nombre.trim(), fila: i + 2, puntos, promedio: media(puntos) })
  })
  if (!notas.length) throw Error('Agrega estudiantes debajo de los encabezados.')
  return notas
}
