import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router";
import Alerta from "../../components/ui/Alerta";
import Boton from "../../components/ui/Boton";
import Cargando from "../../components/ui/Cargando";
import Ventana from "../../components/ui/Ventana";
import { cantidad, fecha, pesos } from "../../config/formato";
import Anular from "../inventario/Anular";
import Dato from "../inventario/Dato";
import { productosApi } from "../productos/api";
import { cuentasApi } from "./api";
import { numero, sumaPagos, totales } from "./calculos";
import { abrirImpresion } from "./imprimir";
import LineasVenta from "./LineasVenta";
import { nuevoPago } from "./pagos";
import PagosVenta from "./PagosVenta";
import { lineasAPeticion, pagosAPeticion } from "./peticion";

// Cuenta abierta de un cliente: trabajos, abonos y lo que falta. Cada accion abre su propia ventana.
export default function DetalleCuenta() {
  const { codigo } = useParams();
  const consultas = useQueryClient();
  const cuenta = useQuery({
    queryKey: ["cuenta", codigo],
    queryFn: () => cuentasApi.obtener(codigo),
  });
  const [ventana, setVentana] = useState(null);
  const actualizar = (datos) => {
    consultas.setQueryData(["cuenta", codigo], datos);
    consultas.invalidateQueries({ queryKey: ["cuentas"] });
    setVentana(null);
  };
  const quitar = useMutation({
    mutationFn: (orden) => cuentasApi.quitarTrabajo(codigo, orden),
    onSuccess: actualizar,
  });
  const anular = useMutation({
    mutationFn: (motivo) => cuentasApi.anular(codigo, motivo),
    onSuccess: actualizar,
  });

  if (cuenta.isPending) {
    return <Cargando />;
  }
  if (cuenta.isError) {
    return <Alerta>{cuenta.error.message}</Alerta>;
  }
  const c = cuenta.data;
  const r = c.resumen;
  const abierta = r.estado === "ABIERTA";

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Link to="/cuentas" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-3 border border-borde bg-superficie p-4 md:grid-cols-4">
        <Dato etiqueta="Cuenta de cobro" valor={r.numero} />
        <Dato etiqueta="Cliente" valor={r.cliente} />
        <Dato etiqueta="Abierta el" valor={fecha(r.fecha)} />
        <Dato
          etiqueta="Estado"
          valor={
            abierta
              ? "Abierta"
              : r.estado === "FACTURADA"
                ? "Facturada"
                : "Anulada"
          }
        />
        <Dato etiqueta="Trabajos" valor={pesos(r.total)} />
        <Dato etiqueta="Abonado" valor={pesos(r.abonado)} />
        <Dato etiqueta="Falta" valor={pesos(r.falta)} />
        {r.factura && (
          <div>
            <p className="text-xs text-suave">Factura</p>
            <Link
              to={"/ventas/" + r.factura}
              className="text-sm font-medium text-marca hover:underline"
            >
              {r.facturaNumero}
            </Link>
          </div>
        )}
      </section>
      {r.estado === "ANULADA" && c.motivoAnulacion && (
        <Alerta>Anulada: {c.motivoAnulacion}</Alerta>
      )}
      {quitar.isError && <Alerta>{quitar.error.message}</Alerta>}

      {abierta && (
        <div className="flex flex-wrap gap-2">
          <Boton icono="bi-plus-lg" onClick={() => setVentana("trabajo")}>
            Agregar trabajo
          </Boton>
          <Boton
            variante="secundario"
            icono="bi-cash"
            onClick={() => setVentana("abono")}
          >
            Registrar abono
          </Boton>
        </div>
      )}

      <section className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Fecha</th>
              <th className="px-3 py-2 font-medium">Trabajo</th>
              <th className="px-3 py-2 text-right font-medium">Cantidad</th>
              <th className="px-3 py-2 text-right font-medium">Total</th>
              {abierta && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {c.trabajos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-suave">
                  Todavía no hay trabajos
                </td>
              </tr>
            )}
            {c.trabajos.map(({ fecha: dia, linea: l }) => (
              <tr key={l.orden}>
                <td className="px-3 py-2 whitespace-nowrap">{fecha(dia)}</td>
                <td className="px-3 py-2">
                  {l.descripcion}
                  {l.medida && l.medida.materiales.length > 0 && (
                    <p className="text-xs text-suave">
                      Gasta{" "}
                      {l.medida.materiales
                        .map(
                          (m) =>
                            cantidad(m.cantidad) +
                            " " +
                            m.unidad.toLowerCase() +
                            " de " +
                            m.nombre,
                        )
                        .join(", ")}
                    </p>
                  )}
                </td>
                <td className="px-3 py-2 text-right whitespace-nowrap">
                  {cantidad(l.cantidad)}{" "}
                  <span className="text-xs text-suave">
                    {l.medida && l.medida.alto
                      ? "pieza"
                      : l.unidad.toLowerCase()}
                  </span>
                </td>
                <td className="px-3 py-2 text-right">{pesos(l.total)}</td>
                {abierta && (
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => quitar.mutate(l.orden)}
                      disabled={quitar.isPending}
                      className="px-1 text-suave hover:text-marca"
                      aria-label="Quitar trabajo"
                      title="Quitar trabajo (el material vuelve al inventario)"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {c.abonos.length > 0 && (
        <section className="flex flex-col gap-2 border border-borde bg-superficie p-4 text-sm">
          <p className="font-semibold">Abonos</p>
          {c.abonos.map((a) => (
            <div
              key={a.codigo}
              className={
                "flex justify-between gap-3 " +
                (a.estado !== "ACTIVO" ? "text-suave line-through" : "")
              }
            >
              <span>
                {fecha(a.fecha)} ·{" "}
                <Link
                  to={"/cartera/recibos/" + a.codigo}
                  className="text-marca hover:underline"
                >
                  {a.numero}
                </Link>{" "}
                <span className="text-suave">{a.medios}</span>
              </span>
              <span>{pesos(a.valor)}</span>
            </div>
          ))}
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        {c.trabajos.length > 0 && (
          <Boton
            variante="secundario"
            icono="bi-printer"
            onClick={() => abrirImpresion("cuenta", codigo, "CARTA")}
          >
            Imprimir cuenta de cobro
          </Boton>
        )}
        {abierta && c.trabajos.length > 0 && (
          <Boton icono="bi-receipt" onClick={() => setVentana("facturar")}>
            Pasar a factura
          </Boton>
        )}
      </div>

      {abierta && (
        <div>
          <Anular
            texto="Anular cuenta"
            ayuda="El material de los trabajos vuelve al inventario. Los abonos quedan como saldo a favor del cliente."
            cargando={anular.isPending}
            error={anular.error}
            onAnular={(motivo) => anular.mutate(motivo)}
          />
        </div>
      )}

      {ventana === "trabajo" && (
        <VentanaTrabajo
          codigo={codigo}
          onListo={actualizar}
          onCerrar={() => setVentana(null)}
        />
      )}
      {ventana === "abono" && (
        <VentanaAbono
          cuenta={c}
          onListo={actualizar}
          onCerrar={() => setVentana(null)}
        />
      )}
      {ventana === "facturar" && (
        <VentanaFacturar
          cuenta={c}
          onListo={actualizar}
          onCerrar={() => setVentana(null)}
        />
      )}
    </div>
  );
}

function VentanaTrabajo({ codigo, onListo, onCerrar }) {
  const impuestos = useQuery({
    queryKey: ["impuestos"],
    queryFn: productosApi.impuestos,
    staleTime: 5 * 60 * 1000,
  });
  const [lineas, setLineas] = useState([]);
  const guardar = useMutation({
    mutationFn: () =>
      cuentasApi.agregarTrabajos(codigo, lineasAPeticion(lineas)),
    onSuccess: onListo,
  });
  const suma = totales(lineas);
  return (
    <Ventana titulo="Agregar trabajo" ancho="max-w-5xl" onCerrar={onCerrar}>
      <p className="text-sm text-suave">
        El material sale del inventario al guardar. Si luego se quita el
        trabajo, vuelve.
      </p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <LineasVenta
        lineas={lineas}
        impuestos={impuestos.data || []}
        onCambiar={setLineas}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          Total <span className="font-semibold">{pesos(suma.total)}</span>
        </p>
        <div className="flex gap-2">
          <Boton
            onClick={() => guardar.mutate()}
            cargando={guardar.isPending}
            disabled={lineas.length === 0}
          >
            Guardar en la cuenta
          </Boton>
          <Boton variante="secundario" onClick={onCerrar}>
            Cancelar
          </Boton>
        </div>
      </div>
    </Ventana>
  );
}

function VentanaAbono({ cuenta, onListo, onCerrar }) {
  const [pagos, setPagos] = useState(() => [nuevoPago("", false)]);
  const valor = sumaPagos(pagos);
  const guardar = useMutation({
    mutationFn: () =>
      cuentasApi.abonar(cuenta.resumen.codigo, {
        medios: pagosAPeticion(pagos),
      }),
    onSuccess: onListo,
  });
  return (
    <Ventana
      titulo={"Abono de " + cuenta.resumen.cliente}
      ancho="max-w-3xl"
      onCerrar={onCerrar}
    >
      <p className="text-sm text-suave">
        Falta {pesos(cuenta.resumen.falta)}. El abono queda a favor del cliente
        y se descuenta al pasar la cuenta a factura.
      </p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <PagosVenta
        pagos={pagos}
        total={0}
        libre
        conCuenta
        onCambiar={setPagos}
      />
      <div className="flex gap-2">
        <Boton
          onClick={() => guardar.mutate()}
          cargando={guardar.isPending}
          disabled={!(numero(valor) > 0)}
        >
          Registrar {numero(valor) > 0 ? pesos(valor) : ""}
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  );
}

function VentanaFacturar({ cuenta, onListo, onCerrar }) {
  const r = cuenta.resumen;
  const [conVencimiento, setConVencimiento] = useState(false);
  const [vencimiento, setVencimiento] = useState("");
  const guardar = useMutation({
    mutationFn: () =>
      cuentasApi.facturar(
        r.codigo,
        conVencimiento && vencimiento ? vencimiento : null,
      ),
    onSuccess: onListo,
  });
  return (
    <Ventana titulo="Pasar a factura" ancho="max-w-lg" onCerrar={onCerrar}>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div className="flex flex-col gap-1 text-sm">
        <Fila
          texto={"Trabajos (" + cuenta.trabajos.length + ")"}
          valor={pesos(r.total)}
        />
        <Fila
          texto="Abonos que se descuentan"
          valor={"−" + pesos(Math.min(Number(r.abonado), Number(r.total)))}
        />
        <Fila texto="Queda debiendo" valor={pesos(r.falta)} fuerte />
      </div>
      <p className="text-xs text-suave">
        Se emite la factura con la fecha de hoy y los mismos trabajos. La cuenta
        queda cerrada.
      </p>
      {conVencimiento ? (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Vence el
          <input
            type="date"
            value={vencimiento}
            onChange={(e) => setVencimiento(e.target.value)}
            className="border border-borde bg-superficie px-3 py-2 text-sm"
          />
        </label>
      ) : (
        <button
          type="button"
          onClick={() => setConVencimiento(true)}
          className="self-start text-xs text-marca hover:underline"
        >
          Elegir otra fecha de vencimiento
        </button>
      )}
      <div className="flex gap-2">
        <Boton onClick={() => guardar.mutate()} cargando={guardar.isPending}>
          Emitir factura
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  );
}

function Fila({ texto, valor, fuerte }) {
  return (
    <div className={"flex justify-between " + (fuerte ? "font-semibold" : "")}>
      <span>{texto}</span>
      <span>{valor}</span>
    </div>
  );
}
