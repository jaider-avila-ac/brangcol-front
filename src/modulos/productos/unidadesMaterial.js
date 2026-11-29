// En que se puede escribir una cantidad segun la unidad del producto, y cuanto vale en esa unidad.
// La primera opcion es la que se ofrece.
const UNIDADES = {
  MTR: [
    ['CM', 'cm', 0.01],
    ['M', 'metros', 1],
    ['MM', 'mm', 0.001],
  ],
  CMT: [
    ['CM', 'cm', 1],
    ['M', 'metros', 100],
    ['MM', 'mm', 0.1],
  ],
  MTK: [
    ['CM2', 'cm²', 0.0001],
    ['M2', 'm²', 1],
  ],
  KGM: [
    ['G', 'gramos', 0.001],
    ['KG', 'kg', 1],
  ],
  GRM: [
    ['G', 'gramos', 1],
    ['KG', 'kg', 1000],
  ],
  LTR: [
    ['ML', 'ml', 0.001],
    ['L', 'litros', 1],
  ],
  MLT: [
    ['ML', 'ml', 1],
    ['L', 'litros', 1000],
  ],
}

export function unidadesDe(unidad, unidadNombre) {
  return UNIDADES[unidad] || [['', (unidadNombre || 'unidad').toLowerCase(), 1]]
}

// Otras unidades en que se puede escribir la cantidad de un producto (cm para uno en metros, g para uno en kg)
export function unidadesMenores(unidad) {
  return (UNIDADES[unidad] || []).filter((o) => o[2] !== 1)
}

// Cantidad escrita (25 cm) pasada a la unidad del producto (0,25 m)
export function aUnidadBase(cantidad, en, unidad) {
  const opcion = (UNIDADES[unidad] || []).find((o) => o[0] === en)
  return Math.round(Number(cantidad || 0) * (opcion ? opcion[2] : 1) * 10000) / 10000
}
