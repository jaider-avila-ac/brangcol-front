// Opciones al crear. El insumo es un producto que no se vende (tipo INSUMO por dentro).
// permiso: solo se ofrece si el plan de la empresa trae esa parte (la sesion solo tiene los permisos del plan).
export const TIPOS = [
  { valor: 'SIMPLE', texto: 'Producto', ayuda: 'Se compra o se vende' },
  { valor: 'SERVICIO', texto: 'Servicio', ayuda: 'Un trabajo que se cobra' },
  { valor: 'COMPUESTO', texto: 'Combo o receta', ayuda: 'Se arma con otros productos', permiso: 'productos:receta:gestionar' },
  { valor: 'FABRICADO', texto: 'Fabricado', ayuda: 'Se produce con insumos', permiso: 'inventario:ensamble:gestionar' },
]

const NOMBRES = {
  SIMPLE: 'Producto',
  INSUMO: 'Insumo',
  SERVICIO: 'Servicio',
  COMPUESTO: 'Combo o receta',
  FABRICADO: 'Fabricado',
}

export const FILTROS_TIPO = [
  { valor: 'SIMPLE', texto: 'Productos' },
  { valor: 'INSUMO', texto: 'Insumos' },
  { valor: 'SERVICIO', texto: 'Servicios' },
  { valor: 'COMPUESTO', texto: 'Combos o recetas' },
  { valor: 'FABRICADO', texto: 'Fabricados' },
]

export const CON_RECETA = ['SERVICIO', 'COMPUESTO', 'FABRICADO']

export const FISICOS = ['SIMPLE', 'INSUMO']

export function nombreTipo(valor) {
  return NOMBRES[valor] || valor
}

// El boton de Producto queda marcado tambien para los insumos
export function tipoVisible(valor) {
  return valor === 'INSUMO' ? 'SIMPLE' : valor
}

// Los que no se pueden guardar sin indicar lo que llevan o gastan
export const RECETA_OBLIGATORIA = ['COMPUESTO', 'FABRICADO']
