// Un grupo con una sola opcion se muestra como enlace directo; con varias, como carpeta
export const menu = [
  {
    grupo: 'Inicio',
    icono: 'bi-house',
    items: [{ ruta: '/', texto: 'Inicio', icono: 'bi-house' }],
  },
  {
    grupo: 'Ventas',
    icono: 'bi-receipt',
    items: [
      { ruta: '/venta-rapida', texto: 'Venta rápida', icono: 'bi-lightning-charge', permiso: 'ventas:pos:vender' },
      { ruta: '/ventas', texto: 'Facturas', icono: 'bi-receipt', permiso: 'ventas:factura:consultar' },
      { ruta: '/cotizaciones', texto: 'Cotizaciones', icono: 'bi-file-earmark-text', permiso: 'ventas:cotizacion:gestionar' },
      { ruta: '/cuentas', texto: 'Cuentas abiertas', icono: 'bi-journal-text', permiso: 'ventas:factura:emitir' },
      { ruta: '/cartera', texto: 'Cartera', icono: 'bi-wallet2', permiso: 'cartera:estado_cuenta:consultar' },
    ],
  },
  {
    grupo: 'Clientes',
    icono: 'bi-people',
    items: [{ ruta: '/terceros', texto: 'Clientes y proveedores', icono: 'bi-people', permiso: 'terceros:tercero:consultar' }],
  },
  {
    grupo: 'Productos y servicios',
    icono: 'bi-box-seam',
    items: [
      { ruta: '/productos', texto: 'Productos y servicios', icono: 'bi-box-seam', permiso: 'productos:item:consultar' },
      { ruta: '/productos/categorias', texto: 'Categorías y marcas', icono: 'bi-tags', permiso: 'productos:item:consultar' },
    ],
  },
  {
    grupo: 'Inventario',
    icono: 'bi-boxes',
    items: [
      { ruta: '/inventario/existencias', texto: 'Existencias', icono: 'bi-boxes', permiso: 'inventario:existencia:consultar' },
      { ruta: '/inventario', texto: 'Movimientos', icono: 'bi-arrow-left-right', permiso: 'inventario:existencia:consultar' },
      { ruta: '/inventario/material', texto: 'Material usado', icono: 'bi-scissors', permiso: 'inventario:existencia:consultar' },
      { ruta: '/compras', texto: 'Compras', icono: 'bi-cart3', permiso: 'compras:compra:consultar' },
    ],
  },
  {
    grupo: 'Dinero',
    icono: 'bi-cash-stack',
    items: [
      { ruta: '/turno', texto: 'Turno de caja', icono: 'bi-cash-coin', permiso: 'ventas:turno:gestionar' },
      { ruta: '/cajas', texto: 'Cajas y bancos', icono: 'bi-safe', permiso: 'tesoreria:movimiento:consultar' },
      { ruta: '/movimientos', texto: 'Gastos e ingresos', icono: 'bi-arrow-left-right', permiso: 'tesoreria:movimiento:consultar' },
      { ruta: '/flujo-caja', texto: 'Flujo de caja', icono: 'bi-graph-up', permiso: 'tesoreria:movimiento:consultar' },
    ],
  },
  {
    grupo: 'Reportes',
    icono: 'bi-bar-chart',
    items: [{ ruta: '/reportes', texto: 'Reportes', icono: 'bi-bar-chart', permiso: 'reportes:general:consultar' }],
  },
  {
    grupo: 'Administración',
    icono: 'bi-gear',
    items: [
      { ruta: '/usuarios', texto: 'Usuarios', icono: 'bi-person-badge', permiso: 'plataforma:usuario:consultar' },
      { ruta: '/empresa', texto: 'Empresa', icono: 'bi-building', permiso: 'plataforma:empresa:consultar' },
    ],
  },
]

export function itemsDelMenu() {
  const items = []
  for (const grupo of menu) {
    for (const item of grupo.items) {
      items.push({ ...item, grupo: grupo.grupo })
    }
  }
  return items
}

// La opcion del menu que corresponde a una ruta: la mas especifica (/productos/categorias antes que /productos)
export function ubicacion(ruta) {
  if (ruta === '/mi-cuenta') {
    return { grupo: 'Cuenta', texto: 'Mi cuenta' }
  }
  let elegido = null
  for (const item of itemsDelMenu()) {
    const coincide = item.ruta === ruta || (item.ruta !== '/' && ruta.startsWith(item.ruta + '/'))
    if (coincide && (!elegido || item.ruta.length > elegido.ruta.length)) {
      elegido = item
    }
  }
  return elegido
}

export function rutaActiva(ruta) {
  const item = ubicacion(ruta)
  return item ? item.ruta : null
}

// Si la ruta actual es de alguna opcion del grupo
export function grupoActivo(grupo, ruta) {
  return grupo.items.some((item) => (item.ruta === '/' ? ruta === '/' : ruta.startsWith(item.ruta)))
}
