import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Alerta from "../../components/ui/Alerta";
import Boton from "../../components/ui/Boton";
import { useDemora } from "../../components/ui/useDemora";
import Ventana from "../../components/ui/Ventana";
import { fecha } from "../../config/formato";
import { productosApi } from "../productos/api";
import { unidadesDe } from "../productos/unidadesMaterial";
import BuscadorProductoVenta from "../ventas/BuscadorProductoVenta";
import { ventasApi } from "../ventas/api";
import { inventarioApi } from "./api";

const CAMPO =
  "border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca";

// Material que se daño o sobro. Primero el material, luego cuanto; lo demas solo si hace falta.
// Con venta va al costo de ese trabajo; sin venta es perdida por desperdicio.
export default function VentanaDesperdicio({ venta, onListo, onCerrar }) {
  const consultas = useQueryClient();
  const [material, setMaterial] = useState(null);
  const [cantidad, setCantidad] = useState("");
  const [en, setEn] = useState("");
  const [enTrabajo, setEnTrabajo] = useState(false);
  const [trabajo, setTrabajo] = useState(venta || null);
  const [conNota, setConNota] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState(null);

  const guardar = useMutation({
    mutationFn: () =>
      inventarioApi.registrarDesperdicio({
        item: material.codigo,
        cantidad: Number(cantidad),
        en: en || null,
        venta: trabajo ? trabajo.codigo : null,
        motivo: motivo.trim() || null,
      }),
    onSuccess: (respuesta) => {
      consultas.invalidateQueries({ queryKey: ["desperdicios"] });
      onListo(respuesta);
    },
  });

  async function elegir(codigo) {
    setError(null);
    const p = await consultas.fetchQuery({
      queryKey: ["producto", codigo],
      queryFn: () => productosApi.obtener(codigo),
      staleTime: 60 * 1000,
    });
    if (!p.manejaInventario) {
      setError(p.nombre + " no maneja inventario");
      return;
    }
    setMaterial(p);
    setEn(unidadesDe(p.unidad, p.unidadSimbolo)[0][0]);
  }

  return (
    <Ventana
      titulo="Registrar desperdicio"
      ancho="max-w-xl"
      onCerrar={onCerrar}
    >
      {venta && (
        <p className="text-sm text-suave">
          Del trabajo de la venta {venta.numero}: su valor se suma al costo de
          esa venta.
        </p>
      )}
      {(error || guardar.error) && (
        <Alerta>{error || guardar.error.message}</Alerta>
      )}

      {!material ? (
        <div className="flex flex-col gap-1 text-sm">
          <span className="font-medium">¿Qué material se desperdició?</span>
          <BuscadorProductoVenta onElegir={elegir} />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between border border-borde px-3 py-2 text-sm">
            <span className="font-medium">{material.nombre}</span>
            <button
              type="button"
              onClick={() => setMaterial(null)}
              className="text-xs text-marca hover:underline"
            >
              Cambiar
            </button>
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-medium">¿Cuánto?</span>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="any"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                autoFocus
                className={CAMPO + " w-32"}
              />
              <select
                value={en}
                onChange={(e) => setEn(e.target.value)}
                className={CAMPO}
              >
                {unidadesDe(material.unidad, material.unidadSimbolo).map(
                  ([valor, texto]) => (
                    <option key={valor} value={valor}>
                      {texto}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>

          {!venta && (
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={enTrabajo}
                  onChange={(e) => setEnTrabajo(e.target.checked)}
                  className="accent-marca"
                />
                Fue en un trabajo vendido
              </label>
              {enTrabajo ? (
                <BuscarVenta elegida={trabajo} onElegir={setTrabajo} />
              ) : (
                <p className="text-xs text-suave">
                  Sin trabajo queda como pérdida por desperdicio.
                </p>
              )}
            </div>
          )}

          {conNota ? (
            <input
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              maxLength={300}
              placeholder="Ej. Se arrugó al laminar"
              className={CAMPO}
            />
          ) : (
            <button
              type="button"
              onClick={() => setConNota(true)}
              className="self-start text-xs text-marca hover:underline"
            >
              <i className="bi bi-plus-lg" /> Agregar una nota
            </button>
          )}

          <div className="flex gap-2">
            <Boton
              onClick={() => guardar.mutate()}
              cargando={guardar.isPending}
              disabled={!(Number(cantidad) > 0) || (enTrabajo && !trabajo)}
            >
              Registrar
            </Boton>
            <Boton variante="secundario" onClick={onCerrar}>
              Cancelar
            </Boton>
          </div>
        </>
      )}
    </Ventana>
  );
}

// Busca la venta del trabajo por su numero o el nombre del cliente
function BuscarVenta({ elegida, onElegir }) {
  const [texto, setTexto] = useState("");
  const busqueda = useDemora(texto.trim());
  const ventas = useQuery({
    queryKey: ["ventas", "desperdicio", busqueda],
    queryFn: () => ventasApi.listar({ texto: busqueda, tamano: 6 }),
    enabled: busqueda.length >= 2,
  });
  if (elegida) {
    return (
      <div className="flex items-center justify-between border border-borde px-3 py-2 text-sm">
        <span>
          {elegida.numero} <span className="text-suave">{elegida.cliente}</span>
        </span>
        <button
          type="button"
          onClick={() => onElegir(null)}
          className="text-xs text-marca hover:underline"
        >
          Cambiar
        </button>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Número de la venta o cliente"
        className={CAMPO}
      />
      {ventas.data && (
        <ul className="border border-borde">
          {ventas.data.content.length === 0 && (
            <li className="px-3 py-2 text-sm text-suave">
              No hay ventas con ese dato
            </li>
          )}
          {ventas.data.content.map((v) => (
            <li key={v.codigo}>
              <button
                type="button"
                onClick={() => onElegir(v)}
                className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-superficie-alt"
              >
                <span>
                  {v.numero} · {v.cliente}
                </span>
                <span className="text-xs text-suave">{fecha(v.fecha)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
