// Explicaciones que se abren con el icono de informacion (componente Ayuda).
// Sirven para cualquier negocio: los ejemplos son generales.
// Cada tema: titulo y partes con un subtitulo corto y su explicacion con ejemplo.
export const AYUDAS = {
  ajustarExistencia: {
    titulo: 'Ajustar existencia',
    partes: [
      { subtitulo: 'De dónde vinieron', texto: 'Si las compró, regístrelo en Compras: ahí quedan el proveedor, el costo y de qué caja o banco salió el dinero. Si ya las tenía, se las dieron o es un sobrante, use Agregar con su motivo.' },
      { subtitulo: 'Proveedor y dinero', texto: 'Solo una compra guarda proveedor y dinero. Un ajuste no mueve caja ni crea deuda.' },
      { subtitulo: 'Me las dieron', texto: 'Agregue la cantidad con costo 0 si no costaron, o deje el costo vacío para usar el costo promedio, y anote el motivo.' },
      { subtitulo: 'Devolución de cliente', texto: 'Se registra desde la factura con una nota crédito, no con un ajuste.' },
      { subtitulo: 'Si hay menos de lo que debería', texto: 'Cuente y use "Dejar en" con lo que hay: la diferencia queda como ajuste. Si sabe que fue merma o desperdicio, anótelo en Material usado en lugar de ajustar, para no descontarlo dos veces.' },
    ],
  },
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
  seMideEn: {
    titulo: 'Se mide en',
    partes: [
      { subtitulo: 'Qué es', texto: 'La unidad en que se cuenta el inventario y se gasta el producto. Ej. metro para una tela o un vinilo, kilo para el azúcar, unidad para una camisa.' },
      { subtitulo: 'No es lo mismo que...', texto: 'Cómo se compra va en "Otras presentaciones" (Ej. rollo = 50 metros). Cómo se le cobra al cliente va en "Cobro por medida" (por unidad o por cm²).' },
      { subtitulo: 'Ejemplo', texto: 'Vinilo de 120 cm: se mide en metro, se compra por rollo de 50 metros y se cobra por cm² con ancho fijo de 120.' },
      { subtitulo: 'Permite decimales', texto: 'Márquelo si se puede usar o vender una parte. Ej. 0,50 m o 1,5 kg.' },
    ],
  },
  codigosBarras: {
    titulo: 'Códigos de barras',
    partes: [
      { subtitulo: 'Es opcional', texto: 'Si se deja vacío no pasa nada: el producto se busca por su nombre o su código interno.' },
      { subtitulo: 'Para qué sirve', texto: 'Para vender con lector: al pasar el código el producto se agrega solo a la venta.' },
      { subtitulo: 'Después', texto: 'Se puede agregar cuando quiera desde la ficha del producto. Un producto puede tener varios códigos.' },
    ],
  },
  yaTieneUnidades: {
    titulo: '¿Ya tiene unidades?',
    partes: [
      { subtitulo: 'Es opcional', texto: 'Crear el producto no exige inventario. Si lo deja vacío queda en 0 y las unidades entran luego con las compras.' },
      { subtitulo: 'Ya las tenía', texto: 'Para lo que ya estaba en la bodega: cuántas hay y su costo. Se puede escribir en la unidad del producto o en una presentación. Ej. 3 en rollo (50 m) = 150 m.' },
      { subtitulo: 'Las compré', texto: 'Al guardar se abre la compra para anotar proveedor, cantidad, costo y si fue de contado o a crédito.' },
    ],
  },
  presentaciones: {
    titulo: 'Otras presentaciones',
    partes: [
      { subtitulo: 'Qué se escribe aquí', texto: 'Solo qué trae cada presentación. Ej. 1 rollo = 50 metros, 1 caja = 12 unidades. No es cuántos se compraron: aquí se define el producto, no el inventario.' },
      { subtitulo: 'Cuántos se compraron', texto: 'Se escribe al registrar la compra (Ej. 3 rollos). Al crear el producto también se puede en el paso opcional "¿Ya tiene unidades?".' },
      { subtitulo: 'Se compra por...', texto: 'Marcada: en Compras y Órdenes de compra aparece esa presentación. Se escribe "3 rollos" con el precio por rollo de la factura y al inventario entran 150 m solos. Sin marcar: al comprar solo aparece la unidad del producto (Ej. metros).' },
      { subtitulo: 'Se vende por...', texto: 'Marcada: en Ventas y Cotizaciones aparece esa presentación para venderla completa, con su precio si se le puso uno. Sin marcar: no aparece al vender, así nadie la vende completa por error.' },
      { subtitulo: 'Ejemplo: se compra por rollo y se cobra por cm²', texto: 'Se compra por rollo ✓, Se vende por rollo ✗. Al proveedor se le registra por rollos; al cliente se le cobra por cm² con la calculadora y el rollo nunca aparece en la venta. En la ficha, el rollo sale como "Solo compra" con su costo.' },
    ],
  },
  cantidadVariable: {
    titulo: 'Cada uno trae distinto',
    partes: [
      { subtitulo: 'Cuándo marcarla', texto: 'Cuando cada empaque no trae siempre lo mismo. Ej. un rollo trae 50 m y otro 45,7 m; un bulto pesa 49,5 kg y otro 50,2 kg.' },
      { subtitulo: 'Qué pasa al comprar', texto: 'Al elegir esa presentación en la compra aparece "Trae ___": se escribe lo que trajo cada uno y al inventario entra esa cantidad, con su costo real.' },
      { subtitulo: 'Distinto largo en la misma compra', texto: 'Se pone una línea por cada largo. Ej. 2 rollos de 50 m en una línea y 1 de 48 m en otra.' },
      { subtitulo: 'Sin marcar', texto: 'Cada empaque trae siempre lo que dice la presentación y no se pregunta.' },
    ],
  },
  cobroMedida: {
    titulo: '¿Cómo se cobra?',
    partes: [
      { subtitulo: 'Depende de en qué se mide', texto: 'Si se mide en unidades, empaques, peso, volumen o tiempo, se cobra por esa unidad y no se pregunta nada más. Solo lo que se mide en metros o metros cuadrados puede cobrarse por medida.' },
      { subtitulo: 'Por metro (o su unidad)', texto: 'Un precio por cada metro, kilo, paquete... Es lo más común.' },
      { subtitulo: 'Por medida', texto: 'Se cobra por el área: ancho x largo x valor del cm². Ej. vidrios, telas, lonas, láminas.' },
      { subtitulo: 'Varios tamaños', texto: 'Si cada tamaño tiene su propio precio, cree un producto por tamaño y cóbrelo por unidad. Ej. Espejo 40 x 60 y Espejo 60 x 60.' },
      { subtitulo: 'Ejemplo completo: material en rollo', texto: 'Vinilo de 120 cm que viene en rollos de 50 m y se cobra por cm²: 1) Se mide en metro, con decimales. 2) Presentación rollo = 50 metros, se compra por rollo, no se vende por rollo. 3) Aquí: por cm², el valor del cm² y ancho fijo 120. 4) La compra se registra por rollos.' },
    ],
  },
  anchoFijo: {
    titulo: 'Ancho fijo',
    partes: [
      { subtitulo: 'Qué es', texto: 'El ancho del material: un rollo, una lámina o una tela de 120 cm. Si se deja vacío, al vender se pide ancho y alto.' },
      { subtitulo: 'Se cobra todo el ancho', texto: 'Material de 120 cm y pedido de 115 x 80: se cobra 120 x 80, porque lo que sobra del ancho no se vende.' },
      { subtitulo: 'Al vender', texto: 'Solo se pide el largo. El inventario baja en metros de largo.' },
      { subtitulo: 'Se mide en metros', texto: 'Para usar ancho fijo, el producto se mide en metros de largo. Ej. lámina de 120 x 240 = 2,4 m de largo.' },
      { subtitulo: 'No es la presentación', texto: 'La presentación dice cómo se compra (1 rollo = 50 m, 1 lámina = 2,4 m). El ancho fijo dice cómo se cobra. Son independientes.' },
    ],
  },
  factoresPrecio: {
    titulo: 'Factores de precio',
    partes: [
      { subtitulo: 'Qué son', texto: 'Niveles de precio sobre la base. Al cotizar se ve la base y la base por cada factor (x2, x3, x4...) para elegir el precio, o escribir otro.' },
      { subtitulo: 'Qué es la base', texto: 'Ancho x largo x valor del cm². Ej. 100 x 80 cm a $2 = $16.000. Con x3 = $48.000.' },
      { subtitulo: 'Multiplican la base, no el costo', texto: 'La base ya es un precio, así que el factor no dice cuánto se gana. Lo que se gana se ve en cada botón ("gana $...") para quien puede ver costos.' },
      { subtitulo: 'Factor sobre el costo', texto: 'Si se usara sobre el costo: x2 = 100 % de recargo pero 50 % de margen sobre la venta; x3 = 200 % de recargo y 66,7 % de margen; x4 = 300 % y 75 %. Doblar el costo no es ganar el 100 % de lo que se cobra.' },
      { subtitulo: 'De cada producto', texto: 'Cada producto tiene los suyos. Se escriben separados por coma, Ej. 2, 3, 4. Si no se marca, al cotizar solo sale la base.' },
    ],
  },
  material: {
    titulo: 'Material usado',
    partes: [
      { subtitulo: 'Para qué', texto: 'Llevar la cuenta de cada material: tengo 50 m, gasté 1,6 m, quedan 48,4 m. Se anota cuando se quiera, sin precio: sale a su costo promedio.' },
      { subtitulo: 'Se usó', texto: 'Material gastado en un trabajo. Se puede anotar suelto o a una venta; si es de una venta, su costo cuenta en la ganancia de esa venta.' },
      { subtitulo: 'Merma y desperdicio', texto: 'Son pérdidas y se anotan sueltas, nunca a una venta. Merma: lo normal al cortar o usar. Desperdicio: por un error o daño.' },
      { subtitulo: 'Productos que ya lo descuentan', texto: 'Si el producto tiene su material en "Lo que lleva", al venderlo se descuenta solo. No se anota otra vez.' },
      { subtitulo: 'Falta anotar', texto: 'Si se vende un servicio o algo sin material amarrado, la venta avisa en rojo. Se puede anotar o marcar que no usó material.' },
      { subtitulo: 'Quedan aprox.', texto: 'Lo que queda es un promedio: puede variar por cortes y sobrantes que no se anotaron.' },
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
