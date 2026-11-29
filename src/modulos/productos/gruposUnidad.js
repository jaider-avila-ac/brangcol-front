// Grupos de unidades para elegir "en que se mide" sin ver una lista larga
export const GRUPOS_UNIDAD = [
  { magnitud: 'UNIDAD', texto: 'Por unidad o empaque', ejemplo: 'Camisa, tornillo, caja, paquete, bulto', icono: 'ph-cube' },
  { magnitud: 'LONGITUD', texto: 'Por largo', ejemplo: 'Tela, cable o vinilo en metros', icono: 'ph-ruler' },
  { magnitud: 'AREA', texto: 'Por área', ejemplo: 'Piso o vidrio en metros cuadrados', icono: 'ph-frame-corners' },
  { magnitud: 'MASA', texto: 'Por peso', ejemplo: 'Azúcar o cemento en kilos', icono: 'ph-scales' },
  { magnitud: 'VOLUMEN', texto: 'Por volumen', ejemplo: 'Tinta o aceite en litros', icono: 'ph-drop' },
  { magnitud: 'TIEMPO', texto: 'Por tiempo', ejemplo: 'Un trabajo que se cobra por horas', icono: 'ph-clock' },
]

const NOMBRE_GRUPO = { UNIDAD: 'Unidades y empaques', LONGITUD: 'Largo', AREA: 'Área', MASA: 'Peso', VOLUMEN: 'Volumen', TIEMPO: 'Tiempo' }

// "Unidad" primero y el resto por nombre
export function unidadesDelGrupo(catalogo, magnitud) {
  const lista = (catalogo || []).filter((u) => u.magnitud === magnitud)
  lista.sort((a, b) => (a.codigo === '94' ? -1 : b.codigo === '94' ? 1 : a.nombre.localeCompare(b.nombre)))
  return lista
}

// Opciones de una lista desplegable agrupadas por magnitud
export function opcionesAgrupadas(catalogo) {
  const opciones = []
  for (const g of GRUPOS_UNIDAD) {
    for (const u of unidadesDelGrupo(catalogo, g.magnitud)) {
      opciones.push({ valor: u.codigo, texto: u.nombre + ' (' + u.simbolo + ')', grupo: NOMBRE_GRUPO[g.magnitud] })
    }
  }
  return opciones
}
