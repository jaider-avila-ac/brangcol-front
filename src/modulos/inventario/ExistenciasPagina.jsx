import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Ayuda from '../../components/ui/Ayuda'
import Boton from '../../components/ui/Boton'
import Casilla from '../../components/ui/Casilla'
import Cifra from '../../components/ui/Cifra'
import Paginacion from '../../components/ui/Paginacion'
import Titulo from '../../components/ui/Titulo'
import { CAMPO } from '../../components/ui/estilosCampo'
import { useDemora } from '../../components/ui/useDemora'
import { porAcabarse, textoExistencia } from '../../config/existencias'
import { pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import AjustarExistencia from './AjustarExistencia'
import { inventarioApi } from './api'
import SelectorBodega from './SelectorBodega'
import { useExistencias } from './useExistencias'

const TAMANO = 50

// Todo lo que hay disponible: cuanto queda de cada producto (unidades, metros, litros...) en una o todas las bodegas
export default function ExistenciasPagina() {
  const { data: sesion } = useSesion()
  const ajusta = tienePermiso(sesion, 'inventario:ajuste:gestionar')
  const [ajustando, setAjustando] = useState(null)
  const [texto, setTexto] = useState('')
  const [bodega, setBodega] = useState('')
  const [soloBajoMinimo, setSoloBajoMinimo] = useState(false)
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const resumen = useQuery({ queryKey: ['existencias', 'resumen'], queryFn: inventarioApi.resumen })
  const lista = useExistencias({ texto: busqueda, bodega, soloBajoMinimo, pagina, tamano: TAMANO })

  function filtrar(cambio) {
    cambio()
    setPagina(0)
  }

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Titulo descripcion="Cuánto hay de cada producto. En rollos y materiales por medida la cantidad es aproximada (cortes y sobrantes)." />

      {resumen.data && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Cifra marco etiqueta="Productos con existencias" valor={resumen.data.productos} />
          <Cifra marco etiqueta="Valor del inventario" valor={pesos(resumen.data.valorTotal)} />
          <Cifra marco etiqueta="Por acabarse" valor={resumen.data.bajoMinimo} fuerte={resumen.data.bajoMinimo > 0} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input value={texto} onChange={(e) => filtrar(() => setTexto(e.target.value))} placeholder="Buscar por nombre o código" className={CAMPO + ' min-w-64 flex-1'} />
        <SelectorBodega id="bodega-existencias" valor={bodega} onCambiar={(v) => filtrar(() => setBodega(v))} todas />
        <Casilla etiqueta="Solo por acabarse" checked={soloBajoMinimo} onChange={(e) => filtrar(() => setSoloBajoMinimo(e.target.checked))} />
        <div className="ml-auto flex flex-wrap items-center gap-4 text-sm">
          <Ayuda tema="ajustarExistencia" />
          <Link to="/inventario/material" className="text-acento hover:underline">
            <i className="bi bi-scissors" /> Anotar material
          </Link>
          <Link to="/inventario?ver=conteo" className="text-acento hover:underline">
            <i className="bi bi-clipboard-check" /> Conteo
          </Link>
        </div>
      </div>

      {lista.data && (
        <>
          <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th className="text-right">Hay</th>
                  <th className="hidden text-right md:table-cell">Avisar desde</th>
                  <th className="hidden text-right sm:table-cell">Costo promedio</th>
                  <th className="hidden text-right sm:table-cell">Valor</th>
                  {ajusta && <th />}
                </tr>
              </thead>
              <tbody>
                {lista.data.content.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-tinta/55">
                      No hay productos con existencias que coincidan
                    </td>
                  </tr>
                )}
                {lista.data.content.map((e) => {
                  const acabandose = porAcabarse(e.cantidad, e.minimo)
                  return (
                    <tr key={e.item}>
                      <td>
                        <Link to={'/productos/' + e.item} className="font-medium text-titulo hover:text-acento hover:underline">
                          {e.nombre}
                        </Link>
                        <p className="text-xs text-tinta/55">{e.sku}</p>
                      </td>
                      <td className={'text-right whitespace-nowrap ' + (acabandose ? 'font-semibold text-acento' : 'font-medium')}>
                        {acabandose && <i className="bi bi-exclamation-circle mr-1" />}
                        {textoExistencia(e.cantidad, e.unidad, e.permiteFraccion)}
                      </td>
                      <td className="hidden text-right whitespace-nowrap text-tinta/55 md:table-cell">{e.minimo !== null ? textoExistencia(e.minimo, e.unidad) : '—'}</td>
                      <td className="hidden text-right sm:table-cell">{pesos(e.costoPromedio)}</td>
                      <td className="hidden text-right sm:table-cell">{pesos(e.valor)}</td>
                      {ajusta && (
                        <td className="text-right">
                          <Boton variante="secundario" icono="bi-sliders" onClick={() => setAjustando(e.item)}>
                            Ajustar
                          </Boton>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} total={lista.data.totalElements} onCambiar={setPagina} />
        </>
      )}
      {ajustando && <AjustarExistencia item={ajustando} onCerrar={() => setAjustando(null)} />}
    </div>
  )
}
