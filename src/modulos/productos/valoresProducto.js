// Convierte entre el producto del servidor y los campos del formulario.
// El precio se guarda sin impuesto; en pantalla se puede escribir con el IVA incluido.

function redondear(valor) {
  return Math.round(valor * 100) / 100
}

export function tarifaDe(impuestos, codigo) {
  const impuesto = (impuestos || []).find((i) => i.codigo === codigo)
  return impuesto ? Number(impuesto.tarifa) : 0
}

export function valoresIniciales(producto, impuestos, tipoInicial) {
  if (!producto) {
    return {
      tipo: tipoInicial || 'SIMPLE',
      nombre: '',
      sku: '',
      descripcion: '',
      categoria: '',
      marca: '',
      unidad: '94',
      permiteFraccion: false,
      impuesto: '',
      precio: '',
      precioMinimo: '',
      incluyeImpuesto: false,
      codigosBarras: [],
      unidades: [],
      manejaInventario: true,
      inicial: { origen: 'TENIA', bodega: '', cantidad: '', presentacion: '', costo: '' },
    }
  }
  const tarifa = Number(producto.tarifaImpuesto || 0)
  return {
    tipo: producto.tipo,
    nombre: producto.nombre,
    sku: producto.sku,
    descripcion: producto.descripcion || '',
    categoria: producto.categoria ? producto.categoria.codigo : '',
    marca: producto.marca ? producto.marca.codigo : '',
    unidad: producto.unidad,
    permiteFraccion: producto.permiteFraccion,
    impuesto: producto.impuesto || '',
    precio: redondear(Number(producto.precioVenta) * (1 + tarifa / 100)),
    precioMinimo: producto.precioMinimo === null || producto.precioMinimo === undefined ? '' : redondear(Number(producto.precioMinimo) * (1 + tarifa / 100)),
    incluyeImpuesto: true,
    codigosBarras: producto.codigosBarras,
    manejaInventario: producto.manejaInventario,
    inicial: { origen: 'TENIA', bodega: '', cantidad: '', presentacion: '', costo: '' },
    unidades: producto.unidades.map((u) => ({
      unidad: u.unidad,
      factor: u.factor,
      precioVenta: u.precioVenta ?? '',
      paraCompra: u.paraCompra,
      paraVenta: u.paraVenta,
      contenidoVariable: Boolean(u.contenidoVariable),
    })),
  }
}

// Insumos y fabricados siempre controlan existencias; servicios y combos nunca; el producto, segun la casilla
export function controlaInventario(valores) {
  return valores.tipo === 'INSUMO' || valores.tipo === 'FABRICADO' || (valores.tipo === 'SIMPLE' && valores.manejaInventario)
}

// Sin cantidad no se envia existencia inicial; el costo va por la unidad escrita (por resma si va en resmas)
function inicialAPeticion(inicial) {
  if (!inicial || inicial.origen === 'COMPRA' || inicial.cantidad === '' || Number(inicial.cantidad) <= 0) {
    return null
  }
  return {
    bodega: inicial.bodega,
    cantidad: Number(inicial.cantidad),
    presentacion: inicial.presentacion || null,
    costo: inicial.costo === '' ? null : Number(inicial.costo),
  }
}

export function aPeticion(valores, impuestos) {
  const tarifa = tarifaDe(impuestos, valores.impuesto)
  const precio = Number(valores.precio || 0)
  return {
    manejaInventario: valores.manejaInventario,
    inicial: controlaInventario(valores) ? inicialAPeticion(valores.inicial) : null,
    tipo: valores.tipo,
    nombre: valores.nombre,
    sku: valores.sku,
    descripcion: valores.descripcion,
    categoria: valores.categoria,
    marca: valores.marca,
    unidad: valores.unidad,
    permiteFraccion: valores.permiteFraccion,
    impuesto: valores.impuesto,
    precioVenta: valores.incluyeImpuesto ? redondear(precio / (1 + tarifa / 100)) : precio,
    precioMinimo: minimoAPeticion(valores.precioMinimo, valores.incluyeImpuesto, tarifa),
    codigosBarras: valores.codigosBarras,
    unidades: valores.unidades.map((u) => ({
      unidad: u.unidad,
      factor: Number(u.factor),
      precioVenta: u.precioVenta === '' ? null : Number(u.precioVenta),
      paraCompra: u.paraCompra,
      paraVenta: u.paraVenta,
      contenidoVariable: Boolean(u.contenidoVariable),
    })),
  }
}

// Precio minimo opcional: vacio es sin minimo
function minimoAPeticion(valor, incluyeImpuesto, tarifa) {
  if (valor === '' || valor === null || valor === undefined) {
    return null
  }
  const numero = Number(valor)
  return incluyeImpuesto ? redondear(numero / (1 + tarifa / 100)) : numero
}
