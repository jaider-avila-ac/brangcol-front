import { pesos } from "../../config/formato";
import { valoresLinea } from "./calculos";
import { cambiarPresentacion } from "./lineaVenta";
import MaterialesLinea from "./MaterialesLinea";
import MedidaLinea from "./MedidaLinea";

const CLASE =
  "border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca";

// Una linea de la venta: cantidad en la presentacion elegida, precio sin IVA y descuento; quien vende los puede cambiar
export default function FilaVenta({ linea, impuestos, onCambiar, onQuitar }) {
  const valores = valoresLinea(linea);

  return (
    <>
      <tr className="align-top">
        <td className="min-w-36 py-2 pr-3">
          {linea.libre ? (
            <div className="flex flex-col gap-1">
              <input
                value={linea.nombre}
                onChange={(e) =>
                  onCambiar({ ...linea, nombre: e.target.value })
                }
                maxLength={500}
                placeholder="¿Qué se vende?"
                className={CLASE + " w-full min-w-48"}
              />
              <select
                value={linea.impuesto}
                onChange={(e) => {
                  const elegido = impuestos.find(
                    (i) => i.codigo === e.target.value,
                  );
                  onCambiar({
                    ...linea,
                    impuesto: e.target.value,
                    tarifa: elegido ? Number(elegido.tarifa) : 0,
                  });
                }}
                className="border border-borde bg-superficie px-1 py-1 text-xs"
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
              <p>{linea.nombre}</p>
              <p className="text-xs text-suave">
                {linea.tarifa > 0 ? "IVA " + linea.tarifa + " %" : "Sin IVA"}
              </p>
            </>
          )}
        </td>
        <td className="py-2 pr-3">
          <div className="flex items-center gap-1">
            <input
              type="number"
              min="0"
              max={linea.maximo}
              step="any"
              value={linea.cantidad}
              onChange={(e) =>
                onCambiar({ ...linea, cantidad: e.target.value })
              }
              className={CLASE + " w-20"}
            />
            {linea.presentaciones && linea.presentaciones.length > 0 ? (
              <select
                value={linea.presentacion}
                onChange={(e) =>
                  onCambiar(cambiarPresentacion(linea, e.target.value))
                }
                className="border border-borde bg-superficie px-1 py-1.5 text-xs"
              >
                <option value="">{linea.unidad}</option>
                {linea.presentaciones.map((p) => (
                  <option key={p.unidad} value={p.unidad}>
                    {p.unidadNombre.toLowerCase()} ({Number(p.factor)})
                  </option>
                ))}
              </select>
            ) : (
              !linea.libre && (
                <span className="text-xs text-suave">{linea.medida ? 'pieza' : linea.unidad}</span>
              )
            )}
          </div>
          {linea.maximo !== undefined && (
            <p className="mt-1 text-xs text-suave">
              Faltan por facturar {linea.maximo}
            </p>
          )}
        </td>
        <td className="py-2 pr-3">
          <input
            type="number"
            min="0"
            step="any"
            value={linea.precio}
            onChange={(e) =>
              onCambiar({
                ...linea,
                precio: e.target.value,
                medida: linea.medida
                  ? { ...linea.medida, precioFijo: true }
                  : null,
              })
            }
            className={CLASE + " w-28"}
          />
        </td>
        <td className="py-2 pr-3">
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={linea.descuento}
            onChange={(e) => onCambiar({ ...linea, descuento: e.target.value })}
            placeholder="0"
            className={CLASE + " w-16"}
          />
        </td>
        <td className="py-2 pr-3 text-right whitespace-nowrap">
          {pesos(valores.total)}
        </td>
        <td className="py-2 text-right">
          <button
            type="button"
            onClick={onQuitar}
            className="px-1 text-suave hover:text-marca"
            aria-label="Quitar"
          >
            <i className="bi bi-trash" />
          </button>
        </td>
      </tr>
      {!linea.cotizacionLinea && (
        <tr className="border-t-0">
          <td colSpan={6} className="pb-3">
            <div className="flex flex-col gap-2">
              {linea.medida && (
                <MedidaLinea linea={linea} onCambiar={onCambiar} />
              )}
              <MaterialesLinea linea={linea} onCambiar={onCambiar} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
