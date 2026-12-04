import CampoDinero from '../../components/ui/CampoDinero'
import AvisoPrecio from './AvisoPrecio'
import DetalleLinea from './DetalleLinea'
import { pesos } from '../../config/formato'
import { valoresLinea } from './calculos'
import { cambiarPresentacion } from './lineaVenta'
import MaterialesLinea from './MaterialesLinea'
import MedidaLinea from './MedidaLinea'
import { unidadesMenores } from '../productos/unidadesMaterial'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'

// Una linea de la venta: cantidad en la presentacion elegida, precio sin IVA y descuento; quien vende los puede cambiar
export default function FilaVenta({ linea, impuestos, onCambiar, onQuitar }) {
  const valores = valoresLinea(linea)
  const menores = linea.medida || linea.libre || linea.cotizacionLinea || !linea.unidadCodigo ? [] : unidadesMenores(linea.unidadCodigo)

  return (
    <>
      <tr className="align-top">
        <td className="min-w-36">
          {linea.libre ? (
            <div className="flex flex-col gap-1">
              <input
                value={linea.nombre}
                onChange={(e) => onCambiar({ ...linea, nombre: e.target.value })}
                maxLength={500}
                placeholder="¿Qué se vende?"
                className={CAMPO_COMPACTO + ' w-full min-w-48'}
              />
              <select
                value={linea.impuesto}
                onChange={(e) => {
                  const elegido = impuestos.find((i) => i.codigo === e.target.value)
                  onCambiar({
                    ...linea,
                    impuesto: e.target.value,
                    tarifa: elegido ? Number(elegido.tarifa) : 0,
                  })
                }}
                className="border border-tinta/10 bg-lienzo px-1 py-1 text-xs"
              >
                <option value="">Sin IVA</option>
                {impuestos.map((i) => (
                  <option key={i.codigo} value={i.codigo}>
                    {i.nombre}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <>
              <p className="whitespace-pre-line">{linea.nombre}</p>
              <p className="text-xs text-tinta/55">{linea.tarifa > 0 ? 'IVA ' + linea.tarifa + ' %' : 'Sin IVA'}</p>
            </>
          )}
          {!linea.cotizacionLinea && (
            <div className="mt-1 flex flex-col">
              <DetalleLinea valor={linea.detalle} onCambiar={(detalle) => onCambiar({ ...linea, detalle })} />
            </div>
          )}
        </td>
        <td>
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              max={linea.maximo}
              step="any"
              value={linea.cantidad}
              onChange={(e) => onCambiar({ ...linea, cantidad: e.target.value })}
              className={CAMPO_COMPACTO + ' w-20'}
            />
            {(linea.presentaciones && linea.presentaciones.length > 0) || menores.length > 0 ? (
              <select
                value={linea.en ? 'en:' + linea.en : linea.presentacion}
                onChange={(e) => onCambiar(cambiarPresentacion(linea, e.target.value))}
                className="border border-tinta/10 bg-lienzo px-1 py-1.5 text-xs"
              >
                <option value="">{linea.unidad}</option>
                {(linea.presentaciones || []).map((p) => (
                  <option key={p.unidad} value={p.unidad}>
                    {p.unidadNombre.toLowerCase()} ({Number(p.factor)})
                  </option>
                ))}
                {menores.map(([codigo, texto]) => (
                  <option key={codigo} value={'en:' + codigo}>
                    {texto}
                  </option>
                ))}
              </select>
            ) : (
              !linea.libre && <span className="text-xs text-tinta/55">{linea.medida ? 'pieza' : linea.unidad}</span>
            )}
          </div>
          {linea.maximo !== undefined && <p className="mt-1 text-xs text-tinta/55">Faltan por facturar {linea.maximo}</p>}
        </td>
        <td>
          <CampoDinero
            value={linea.precio}
            onChange={(e) =>
              onCambiar({
                ...linea,
                precio: e.target.value,
                medida: linea.medida ? { ...linea.medida, precioFijo: true } : null,
              })
            }
            className={CAMPO_COMPACTO + ' w-28'}
          />
          {linea.en && <p className="mt-1 text-xs text-tinta/55">Precio por {linea.unidad}</p>}
          <AvisoPrecio linea={linea} />
        </td>
        <td>
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={linea.descuento}
            onChange={(e) => onCambiar({ ...linea, descuento: e.target.value })}
            placeholder="0"
            className={CAMPO_COMPACTO + ' w-16'}
          />
        </td>
        <td className="text-right whitespace-nowrap">{pesos(valores.total)}</td>
        <td className="text-right">
          <button type="button" onClick={onQuitar} className="px-1 text-tinta/55 hover:text-acento" aria-label="Quitar">
            <i className="bi bi-trash" />
          </button>
        </td>
      </tr>
      {!linea.cotizacionLinea && (
        <tr className="border-t-0">
          <td colSpan={6} className="pb-3">
            <div className="flex flex-col gap-2">
              {linea.medida && <MedidaLinea linea={linea} onCambiar={onCambiar} />}
              <MaterialesLinea linea={linea} onCambiar={onCambiar} />
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
