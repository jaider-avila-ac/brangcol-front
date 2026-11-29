// Datos de cobro para el formulario, desde lo guardado (o vacios para un producto nuevo)
export function cobroInicial(medida) {
  if (!medida) {
    return { formaCobro: 'UNIDAD', valorCm2: '', enRollo: false, anchoRollo: '', usaMultiplicadores: false, medidasFijas: [] }
  }
  return {
    formaCobro: medida.formaCobro,
    valorCm2: medida.valorCm2 === null ? '' : String(Number(medida.valorCm2)),
    enRollo: medida.anchoRollo !== null,
    anchoRollo: medida.anchoRollo === null ? '' : String(Number(medida.anchoRollo)),
    usaMultiplicadores: medida.usaMultiplicadores,
    medidasFijas: medida.medidasFijas.map((f) => ({ ancho: String(Number(f.ancho)), alto: String(Number(f.alto)), precio: String(Number(f.precio)) })),
  }
}

export function cobroAPeticion(datos) {
  return {
    formaCobro: datos.formaCobro,
    valorCm2: datos.valorCm2 === '' ? null : Number(datos.valorCm2),
    anchoRollo: datos.enRollo && datos.anchoRollo !== '' ? Number(datos.anchoRollo) : null,
    usaMultiplicadores: datos.usaMultiplicadores,
    medidasFijas: datos.medidasFijas.map((f) => ({ ancho: Number(f.ancho), alto: Number(f.alto), precio: Number(f.precio) })),
  }
}
