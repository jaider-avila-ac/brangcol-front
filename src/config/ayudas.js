// Explicaciones que se abren con el icono de informacion (componente Ayuda).
// Cada tema: titulo y partes con un subtitulo corto y su explicacion con ejemplo.
export const AYUDAS = {
  tipoProducto: {
    titulo: '¿Qué es?',
    partes: [
      { subtitulo: 'Producto', texto: 'Algo físico que se compra y se vende tal cual. Ej. una agenda, un rollo de vinilo.' },
      { subtitulo: 'Servicio', texto: 'Un trabajo que se cobra. Ej. diseño de logo, instalación de aviso. Puede gastar insumos.' },
      { subtitulo: 'Combo o receta', texto: 'Se arma con otros productos al venderlo. Ej. kit escolar: al venderlo se descuentan sus partes.' },
      { subtitulo: 'Fabricado', texto: 'Se produce antes con insumos y queda guardado para vender. Ej. talonarios impresos.' },
    ],
  },
  seVende: {
    titulo: 'Se vende',
    partes: [
      { subtitulo: 'Marcado', texto: 'Aparece al vender y cotizar. Ej. una agenda o un vinilo que se le vende al cliente.' },
      { subtitulo: 'Sin marcar', texto: 'Es un insumo: se compra para usarlo en el negocio, no para venderlo. Ej. tinta, papel de impresión, pegante. Se compra y se gasta, pero no aparece en ventas.' },
    ],
  },
  existencias: {
    titulo: 'Lleva existencias',
    partes: [
      { subtitulo: 'Marcado', texto: 'El sistema cuenta cuántas hay: suben con cada compra, bajan con cada venta o gasto y avisa cuando se están acabando. Ej. rollos de vinilo, resmas de papel.' },
      { subtitulo: 'Sin marcar', texto: 'No se cuenta cuántas hay. Para lo que se pide por encargo o lo que no vale la pena contar, como una tinta que solo se revisa cuando se acaba.' },
    ],
  },
  presentaciones: {
    titulo: 'Otras presentaciones',
    partes: [
      { subtitulo: 'Para qué sirven', texto: 'Para comprar o vender el mismo producto en otra cantidad. El inventario siempre se lleva en la unidad del producto.' },
      { subtitulo: 'Ejemplo', texto: 'Vinilo que se mide en metros: presentación "rollo = 50 metros". Se compra por rollos y se vende o gasta por metros.' },
      { subtitulo: 'Compra / Venta', texto: 'Marque si esa presentación se usa al comprar, al vender o en ambos.' },
    ],
  },
  cantidadVariable: {
    titulo: 'Cantidad variable',
    partes: [
      { subtitulo: 'Cuándo marcarla', texto: 'Cuando cada rollo o empaque no trae siempre lo mismo. Ej. un rollo trae 50 m y otro 45,7 m.' },
      { subtitulo: 'Qué pasa al comprar', texto: 'Se escribe lo que trajo cada uno y al inventario entran esos metros, con su costo real por metro.' },
    ],
  },
  cobroMedida: {
    titulo: '¿Cómo se cobra?',
    partes: [
      { subtitulo: 'Por unidad', texto: 'Un precio fijo por cada unidad o presentación. Ej. una agenda.' },
      { subtitulo: 'Por cm²', texto: 'Se cobra por el área: ancho x largo x valor del cm². Ej. vinilo, banner, lona.' },
      { subtitulo: 'Por tamaño', texto: 'Cada tamaño tiene su precio y no se multiplica. Ej. acrílico 40 x 60 a $100.000.' },
    ],
  },
  rollo: {
    titulo: 'Es un rollo',
    partes: [
      { subtitulo: 'Ancho completo', texto: 'Se cobra siempre todo el ancho del rollo. Rollo de 120 cm e impresión de 115 x 80: se cobra 120 x 80.' },
      { subtitulo: 'Al vender', texto: 'Solo se pide el largo. El inventario baja en metros de largo.' },
      { subtitulo: 'Unidad', texto: 'El producto debe medirse en metros.' },
    ],
  },
  multiplicadores: {
    titulo: 'Multiplicadores',
    partes: [
      { subtitulo: 'Qué hacen', texto: 'Al cotizar muestran la base multiplicada (x2, x3, x4...) para elegir el precio. Ej. base $24.000, x4 = $96.000.' },
      { subtitulo: 'Dónde se cambian', texto: 'En Productos → Acabados y multiplicadores.' },
    ],
  },
  desperdicio: {
    titulo: 'Desperdicio',
    partes: [
      { subtitulo: 'Qué es', texto: 'Material que se pierde por un error o un daño: una impresión que salió mal, un vinilo que se arrugó, material mojado. No se puede prever.' },
      { subtitulo: 'Cómo se registra', texto: 'Se anota cuando se quiera, con el material y la cantidad. Sale del inventario a su costo.' },
      { subtitulo: 'En las cuentas', texto: 'Es una pérdida (gasto), no parte del costo de un trabajo.' },
      { subtitulo: 'No confundir con merma', texto: 'La merma es la pérdida normal del proceso (refile, prueba de color). Se configura como % en las recetas y se descuenta sola.' },
    ],
  },
  merma: {
    titulo: 'Merma %',
    partes: [
      { subtitulo: 'Qué es', texto: 'La pérdida normal y esperada al usar el material, aunque todo salga bien. Ej. el sobrante al cortar o lo que gasta la máquina al arrancar.' },
      { subtitulo: 'Cómo funciona', texto: 'Con 5 %, si el producto lleva 1 m, al venderlo se descuentan 1,05 m y ese costo queda en el producto.' },
      { subtitulo: 'No confundir con desperdicio', texto: 'El desperdicio es por un error o daño y se anota aparte en Inventario → Desperdicio.' },
    ],
  },
}
