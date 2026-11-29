// Explicaciones que se abren con el icono de informacion (componente Ayuda).
// Sirven para cualquier negocio: los ejemplos son generales.
// Cada tema: titulo y partes con un subtitulo corto y su explicacion con ejemplo.
export const AYUDAS = {
  tipoProducto: {
    titulo: '¿Qué es?',
    partes: [
      { subtitulo: 'Producto', texto: 'Algo que se compra y se vende tal cual. Ej. una camisa, un tornillo, una gaseosa.' },
      { subtitulo: 'Servicio', texto: 'Un trabajo que se cobra. Ej. una instalación, una reparación, un diseño. Puede gastar materiales.' },
      { subtitulo: 'Combo o receta', texto: 'Se arma con otros productos al venderlo. Ej. un combo de comida o un kit escolar: al venderlo se descuentan sus partes.' },
      { subtitulo: 'Fabricado', texto: 'Se produce antes con materiales y queda guardado para vender. Ej. pan, uniformes, muebles.' },
    ],
  },
  seVende: {
    titulo: 'Se vende',
    partes: [
      { subtitulo: 'Marcado', texto: 'Aparece al vender y cotizar. Ej. lo que se le ofrece al cliente.' },
      { subtitulo: 'Sin marcar', texto: 'Es un insumo: se compra para usarlo en el negocio, no para venderlo. Ej. materia prima, empaques, artículos de aseo. Se compra y se gasta, pero no aparece en ventas.' },
    ],
  },
  existencias: {
    titulo: 'Lleva existencias',
    partes: [
      { subtitulo: 'Marcado', texto: 'El sistema cuenta cuántas hay: suben con cada compra, bajan con cada venta o gasto y avisa cuando se están acabando.' },
      { subtitulo: 'Sin marcar', texto: 'No se cuenta cuántas hay. Para lo que se pide por encargo o lo que no vale la pena contar, como algo que solo se revisa cuando se acaba.' },
    ],
  },
  presentaciones: {
    titulo: 'Otras presentaciones',
    partes: [
      { subtitulo: 'Para qué sirven', texto: 'Para comprar o vender el mismo producto en otra cantidad. El inventario siempre se lleva en la unidad del producto.' },
      { subtitulo: 'Ejemplos', texto: 'Caja de 12 que se vende por unidad. Bulto de 50 kg que se vende por kilo. Rollo de 100 m que se vende por metro.' },
      { subtitulo: 'Qué se escribe aquí', texto: 'Solo qué trae cada presentación. Ej. 1 rollo = 50 metros. No es cuántos rollos se compraron.' },
      { subtitulo: 'Cuántos se compraron', texto: 'Se escribe al registrar la compra (Ej. 3 rollos) o, al crear el producto, en el paso "¿Ya tiene unidades?".' },
      { subtitulo: 'Se compra por...', texto: 'Marcada: al comprar se puede elegir esa presentación. Ej. comprar 3 rollos.' },
      { subtitulo: 'Se vende por...', texto: 'Marcada: al vender se puede elegir esa presentación. Ej. vender un rollo completo. Si solo se vende por metros, déjela sin marcar.' },
    ],
  },
  cantidadVariable: {
    titulo: 'Cantidad variable',
    partes: [
      { subtitulo: 'Cuándo marcarla', texto: 'Cuando cada empaque no trae siempre lo mismo. Ej. un rollo trae 50 m y otro 45,7 m; un bulto pesa 49,5 kg y otro 50,2 kg.' },
      { subtitulo: 'Qué pasa al comprar', texto: 'Se escribe lo que trajo cada uno y al inventario entra esa cantidad, con su costo real.' },
    ],
  },
  cobroMedida: {
    titulo: '¿Cómo se cobra?',
    partes: [
      { subtitulo: 'Por unidad', texto: 'Un precio fijo por cada unidad o presentación. Es lo más común.' },
      { subtitulo: 'Por cm²', texto: 'Se cobra por el área: ancho x largo x valor del cm². Ej. vidrios, telas, lonas, láminas.' },
      { subtitulo: 'Por tamaño', texto: 'Cada tamaño tiene su precio y no se multiplica. Ej. un espejo de 40 x 60 a un precio y uno de 60 x 60 a otro.' },
    ],
  },
  rollo: {
    titulo: 'Es un rollo',
    partes: [
      { subtitulo: 'Ancho completo', texto: 'Se cobra siempre todo el ancho del rollo. Rollo de 120 cm y pedido de 115 x 80: se cobra 120 x 80.' },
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
  acabados: {
    titulo: 'Acabados',
    partes: [
      { subtitulo: 'Qué son', texto: 'Algo que se le agrega a un producto que se cobra por cm². Ej. pulido de un vidrio, un recubrimiento, un marco.' },
      { subtitulo: 'Valor', texto: 'Su valor por cm² se suma al del producto al calcular el precio.' },
      { subtitulo: 'Material que gasta', texto: 'Si el acabado usa otro material, se descuenta del inventario la misma medida del trabajo.' },
    ],
  },
  desperdicio: {
    titulo: 'Desperdicio',
    partes: [
      { subtitulo: 'Qué es', texto: 'Material o producto que se pierde por un error o un daño: algo que se dañó, se venció, se rompió o se hizo mal. No se puede prever.' },
      { subtitulo: 'Cómo se registra', texto: 'Se anota cuando se quiera, con el producto y la cantidad. Sale del inventario a su costo.' },
      { subtitulo: 'En las cuentas', texto: 'Es una pérdida (gasto), no parte del costo de lo que se vende.' },
      { subtitulo: 'No confundir con merma', texto: 'La merma es la pérdida normal del proceso, que pasa aunque todo salga bien. Se anota aparte como Merma, con su cantidad.' },
    ],
  },
  merma: {
    titulo: 'Merma',
    partes: [
      { subtitulo: 'Qué es', texto: 'La pérdida normal y esperada al usar un material, aunque todo salga bien. Ej. el sobrante al cortar una tela, lo que se evapora al cocinar, las cáscaras al pelar.' },
      { subtitulo: 'Cómo se registra', texto: 'Se anota cuando ocurre, con el material y la cantidad en su unidad: kg, g, L, ml, unidades, m, cm o m². Baja del inventario a su costo.' },
      { subtitulo: 'El porcentaje', texto: 'Muestra cuánto representa lo perdido frente a lo que había. Sirve para analizar las pérdidas; no hay que llenarlo aparte.' },
      { subtitulo: 'No confundir con desperdicio', texto: 'El desperdicio es por un error o daño. La merma es la pérdida normal del proceso.' },
    ],
  },
}
