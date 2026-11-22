// Abre el documento listo para imprimir (o guardar en PDF) en una pestana nueva
export function abrirImpresion(tipo, codigo, formato) {
  const ruta = '/imprimir/' + tipo + '/' + codigo + '?formato=' + (formato || 'CARTA') + '&auto=1'
  window.open(ruta, '_blank', 'noopener')
}
