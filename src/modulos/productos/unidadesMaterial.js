// En que se puede escribir una cantidad segun la unidad del producto: la primera es la que se ofrece
const UNIDADES = {
  MTR: [['CM', 'cm'], ['M', 'metros'], ['MM', 'mm']],
  CMT: [['CM', 'cm'], ['M', 'metros'], ['MM', 'mm']],
  MTK: [['CM2', 'cm²'], ['M2', 'm²']],
  KGM: [['G', 'gramos'], ['KG', 'kg']],
  GRM: [['G', 'gramos'], ['KG', 'kg']],
  LTR: [['ML', 'ml'], ['L', 'litros']],
  MLT: [['ML', 'ml'], ['L', 'litros']],
}

export function unidadesDe(unidad, unidadNombre) {
  return UNIDADES[unidad] || [['', (unidadNombre || 'unidad').toLowerCase()]]
}
