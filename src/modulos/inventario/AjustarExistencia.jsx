import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Ayuda from '../../components/ui/Ayuda'
import Boton from '../../components/ui/Boton'
import CampoDinero from '../../components/ui/CampoDinero'
import Ventana from '../../components/ui/Ventana'
import { CAMPO } from '../../components/ui/estilosCampo'
import { numero } from '../../config/calculo'
import { textoExistencia } from '../../config/existencias'
import { productosApi } from '../productos/api'
import { unidadesDe } from '../productos/unidadesMaterial'
import { inventarioApi } from './api'
import SelectorBodega from './SelectorBodega'
import { useBodegas } from './useBodegas'

const ACCIONES = [
  ['AGREGAR', 'Agregar', 'bi-plus-lg'],
  ['RETIRAR', 'Retirar', 'bi-dash-lg'],
  ['DEJAR', 'Dejar en', 'bi-clipboard-check'],
]

const ORIGENES = [
  ['TENIA', 'Ya las tenía, me las dieron o sobrante'],
  ['COMPRA', 'Las compré'],
  ['DEVOLUCION', 'Devolución de cliente'],
]

const MOTIVO = { AGREGAR: 'Entrada de unidades', RETIRAR: 'Salida de unidades', DEJAR: 'Ajuste por conteo' }

const EJEMPLO_MOTIVO = { AGREGAR: 'Ya las tenía, regalo, sobrante', RETIRAR: 'Dañado, faltante, muestra', DEJAR: 'Error de conteo, robo' }

// Controlar lo que hay de un producto en una bodega: agregar, retirar o dejar en lo que se conto.
// Al agregar se aclara de donde vinieron: compra (va a Compras), ya las tenia o devolucion.
export default function AjustarExistencia({ item, onCerrar }) {
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const producto = useQuery({ queryKey: ['producto', item], queryFn: () => productosApi.obtener(item) })
  const bodegas = useBodegas()
  const principal = (bodegas.data || []).find((b) => b.predeterminada && b.activa)
  const [bodega, setBodega] = useState(null)
  const enBodega = bodega === null ? (principal ? principal.codigo : '') : bodega
  const porBodega = useQuery({ queryKey: ['existencias', 'bodegas', item], queryFn: () => inventarioApi.porBodega(item) })
  const [accion, setAccion] = useState('AGREGAR')
  const [origen, setOrigen] = useState('TENIA')
  const [valor, setValor] = useState('')
  const [en, setEn] = useState(null)
  const [costo, setCosto] = useState('')
  const [motivo, setMotivo] = useState('')

  const p = producto.data
  const opciones = p ? unidadesDe(p.unidad, p.unidadSimbolo) : []
  const unidad = opciones.find((o) => o[0] === en) || opciones.find((o) => o[2] === 1) || opciones[0]
  const cantidad = unidad ? numero(valor) * unidad[2] : 0
  const fila = (porBodega.data || []).find((b) => b.bodega === enBodega)
  const hay = fila ? Number(fila.cantidad) : 0
  const quedara = accion === 'AGREGAR' ? hay + cantidad : accion === 'RETIRAR' ? hay - cantidad : cantidad

  // Lo que entro por compra o devolucion no se registra como ajuste: se hace en su pantalla
  const vaACompras = accion === 'AGREGAR' && origen === 'COMPRA'
  const vaADevolucion = accion === 'AGREGAR' && origen === 'DEVOLUCION'
  const soloAjuste = !vaACompras && !vaADevolucion

  // Dejar en lo contado es un ajuste por la diferencia (mismo permiso que agregar o retirar);
  // el conteo completo de una bodega es otra funcion (inventario avanzado)
  const diferencia = quedara - hay
  const entra = accion === 'AGREGAR' || (accion === 'DEJAR' && diferencia > 0)

  const guardar = useMutation({
    mutationFn: () => {
      const linea = { item, sentido: entra ? 'ENTRADA' : 'SALIDA', cantidad: accion === 'DEJAR' ? Math.abs(diferencia) : cantidad }
      if (accion === 'AGREGAR' && costo !== '') {
        linea.costo = numero(costo) / (unidad ? unidad[2] : 1)
      }
      return inventarioApi.registrarAjuste({ clase: 'AJUSTE', bodega: enBodega, motivo: motivo.trim() || MOTIVO[accion], lineas: [linea] })
    },
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['producto', item] })
      consultas.invalidateQueries({ queryKey: ['kardex'] })
      consultas.invalidateQueries({ queryKey: ['ajustes'] })
      onCerrar()
    },
  })

  if (!p) {
    return null
  }
  const valido = soloAjuste && enBodega && (accion === 'DEJAR' ? valor !== '' && diferencia !== 0 : cantidad > 0) && quedara >= 0

  return (
    <Ventana titulo={'Ajustar existencia · ' + p.nombre} ancho="max-w-lg" onCerrar={onCerrar}>
      {(bodegas.data || []).filter((b) => b.activa).length > 1 && <SelectorBodega id="bodega-ajuste" valor={enBodega} onCambiar={setBodega} />}
      <p className="text-sm text-tinta/55">
        Hay ahora <span className="font-semibold text-titulo">{textoExistencia(hay, p.unidadSimbolo, p.permiteFraccion)}</span>
      </p>

      <div className="flex border border-tinta/10 text-sm">
        {ACCIONES.map(([clave, texto, icono]) => (
          <button key={clave} type="button" onClick={() => setAccion(clave)} className={'flex-1 px-3 py-2 ' + (accion === clave ? 'bg-marca text-blanco' : 'hover:bg-tinta/5')}>
            <i className={'bi ' + icono} /> {texto}
          </button>
        ))}
      </div>

      {accion === 'AGREGAR' && (
        <div className="flex flex-col gap-2 text-sm">
          <span className="flex items-center gap-1 font-medium">
            ¿De dónde vinieron? <Ayuda tema="ajustarExistencia" />
          </span>
          <div className="flex flex-col gap-1">
            {ORIGENES.map(([clave, texto]) => (
              <label key={clave} className="flex items-center gap-2">
                <input type="radio" name="origen" checked={origen === clave} onChange={() => setOrigen(clave)} className="accent-marca" />
                {texto}
              </label>
            ))}
          </div>
        </div>
      )}

      {vaACompras ? (
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-tinta/55">Registra la compra para guardar el proveedor, el costo y de qué caja o banco salió el dinero.</p>
          <Boton
            icono="bi-cart"
            onClick={() => {
              onCerrar()
              navegar('/compras/nueva?producto=' + item)
            }}
          >
            Ir a Compras
          </Boton>
        </div>
      ) : vaADevolucion ? (
        <div className="flex flex-col gap-3 text-sm">
          <p className="text-tinta/55">La devolución de un cliente se registra desde la factura con una nota crédito.</p>
          <Boton
            icono="bi-receipt"
            onClick={() => {
              onCerrar()
              navegar('/ventas')
            }}
          >
            Ir a Facturas
          </Boton>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-medium">{accion === 'AGREGAR' ? '¿Cuánto entra?' : accion === 'RETIRAR' ? '¿Cuánto sale?' : '¿Cuánto hay contado?'}</span>
            <div className="flex gap-2">
              <input type="number" min="0" step="any" value={valor} onChange={(e) => setValor(e.target.value)} autoFocus className={CAMPO + ' w-36'} />
              {opciones.length > 1 ? (
                <select value={unidad[0]} onChange={(e) => setEn(e.target.value)} className={CAMPO}>
                  {opciones.map(([clave, texto]) => (
                    <option key={clave} value={clave}>
                      {texto}
                    </option>
                  ))}
                </select>
              ) : (
                <span className="self-center text-tinta/55">{p.unidadSimbolo}</span>
              )}
            </div>
          </div>

          {accion === 'AGREGAR' && (
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">Costo por {unidad ? unidad[1] : p.unidadSimbolo} (opcional)</span>
              <CampoDinero value={costo} onChange={(e) => setCosto(e.target.value)} placeholder="Si no lo sabe, se usa el costo promedio" className={CAMPO} />
            </label>
          )}
          <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder={'Motivo (opcional). Ej. ' + EJEMPLO_MOTIVO[accion]} className={CAMPO} />

          {accion === 'DEJAR' && valor !== '' && quedara < hay && (
            <p className="text-sm text-tinta/55">
              Faltan {textoExistencia(hay - quedara, p.unidadSimbolo, p.permiteFraccion)} y quedarán como ajuste. Si fue merma o desperdicio, mejor anótelo en Material usado en lugar de este ajuste,
              para que cuente como pérdida.
            </p>
          )}
          {valor !== '' && (
            <p className={'text-sm ' + (quedara < 0 ? 'font-semibold text-acento' : 'text-tinta/55')}>
              {quedara < 0 ? 'No hay tanto para retirar' : 'Quedará ' + textoExistencia(quedara, p.unidadSimbolo, p.permiteFraccion)}
            </p>
          )}
          {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
          <div className="flex gap-2">
            <Boton icono="bi-check-lg" cargando={guardar.isPending} disabled={!valido} onClick={() => guardar.mutate()}>
              Guardar
            </Boton>
            <Boton variante="secundario" onClick={onCerrar}>
              Cancelar
            </Boton>
          </div>
        </>
      )}
    </Ventana>
  )
}
