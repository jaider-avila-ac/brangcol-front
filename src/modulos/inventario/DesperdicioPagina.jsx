import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import Alerta from "../../components/ui/Alerta";
import Boton from "../../components/ui/Boton";
import Cargando from "../../components/ui/Cargando";
import Titulo from "../../components/ui/Titulo";
import Ventana from "../../components/ui/Ventana";
import { cantidad, fecha, pesos } from "../../config/formato";
import { tienePermiso, useSesion } from "../auth/useSesion";
import Anular from "./Anular";
import { inventarioApi } from "./api";
import VentanaDesperdicio from "./VentanaDesperdicio";

function mesActual() {
  const hoy = new Date();
  return hoy.getFullYear() + "-" + String(hoy.getMonth() + 1).padStart(2, "0");
}

function rango(mes) {
  const [anio, numero] = mes.split("-").map(Number);
  const ultimo = new Date(anio, numero, 0).getDate();
  return {
    desde: mes + "-01",
    hasta: mes + "-" + String(ultimo).padStart(2, "0"),
  };
}

// Material desperdiciado en el mes: lo que va a trabajos y lo que es perdida
export default function DesperdicioPagina() {
  const { data: sesion } = useSesion();
  const puede = tienePermiso(sesion, "inventario:desperdicio:gestionar");
  const [mes, setMes] = useState(mesActual());
  const [registrando, setRegistrando] = useState(false);
  const [anulando, setAnulando] = useState(null);
  const lista = useQuery({
    queryKey: ["desperdicios", mes],
    queryFn: () => inventarioApi.desperdicios(rango(mes)),
  });

  const vigentes = lista.data
    ? lista.data.filter((d) => d.estado === "REGISTRADO")
    : [];
  let enTrabajos = 0;
  let perdida = 0;
  for (const d of vigentes) {
    if (d.venta) {
      enTrabajos += Number(d.costo);
    } else {
      perdida += Number(d.costo);
    }
  }

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Titulo descripcion="Material dañado o sobrante. Sale del inventario a su costo: en un trabajo suma al costo de esa venta, si no es pérdida.">
        Desperdicio
      </Titulo>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          type="month"
          value={mes}
          onChange={(e) => e.target.value && setMes(e.target.value)}
          className="border border-borde bg-superficie px-3 py-2 text-sm"
        />
        {puede && (
          <Boton icono="bi-plus-lg" onClick={() => setRegistrando(true)}>
            Registrar desperdicio
          </Boton>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Cifra
          titulo="En trabajos"
          valor={enTrabajos}
          ayuda="Suma al costo de las ventas"
        />
        <Cifra
          titulo="Pérdida"
          valor={perdida}
          ayuda="Pérdida por desperdicio"
        />
        <Cifra titulo="Total del mes" valor={enTrabajos + perdida} />
      </div>

      {lista.isPending ? (
        <Cargando />
      ) : lista.isError ? (
        <Alerta>{lista.error.message}</Alerta>
      ) : lista.data.length === 0 ? (
        <p className="py-6 text-center text-sm text-suave">
          No hay desperdicio registrado este mes
        </p>
      ) : (
        <div className="overflow-x-auto border border-borde bg-superficie">
          <table className="w-full text-sm">
            <thead className="bg-superficie-alt text-left text-suave">
              <tr>
                <th className="px-3 py-2 font-medium">Fecha</th>
                <th className="px-3 py-2 font-medium">Material</th>
                <th className="px-3 py-2 text-right font-medium">Cantidad</th>
                <th className="px-3 py-2 text-right font-medium">Costo</th>
                <th className="px-3 py-2 font-medium">Va a</th>
                {puede && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {lista.data.map((d) => (
                <tr
                  key={d.codigo}
                  className={
                    d.estado === "ANULADO" ? "text-suave line-through" : ""
                  }
                >
                  <td className="px-3 py-2 whitespace-nowrap">
                    {fecha(d.fecha)}
                  </td>
                  <td className="px-3 py-2">
                    {d.material}
                    {d.motivo && (
                      <p className="text-xs text-suave">{d.motivo}</p>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {cantidad(d.cantidad)} {d.unidad.toLowerCase()}
                  </td>
                  <td className="px-3 py-2 text-right">{pesos(d.costo)}</td>
                  <td className="px-3 py-2">
                    {d.venta ? (
                      <Link
                        to={"/ventas/" + d.venta}
                        className="text-marca hover:underline"
                      >
                        Venta {d.ventaNumero}
                      </Link>
                    ) : (
                      "Pérdida"
                    )}
                  </td>
                  {puede && (
                    <td className="px-3 py-2 text-right">
                      {d.estado === "REGISTRADO" && (
                        <button
                          type="button"
                          onClick={() => setAnulando(d)}
                          className="text-xs text-marca hover:underline"
                        >
                          Anular
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {registrando && (
        <VentanaDesperdicio
          onListo={() => setRegistrando(false)}
          onCerrar={() => setRegistrando(false)}
        />
      )}
      {anulando && (
        <VentanaAnular
          desperdicio={anulando}
          onCerrar={() => setAnulando(null)}
        />
      )}
    </div>
  );
}

function Cifra({ titulo, valor, ayuda }) {
  return (
    <div className="border border-borde bg-superficie p-3">
      <p className="text-xs text-suave">{titulo}</p>
      <p className="text-lg font-semibold">{pesos(valor)}</p>
      {ayuda && <p className="text-xs text-suave">{ayuda}</p>}
    </div>
  );
}

function VentanaAnular({ desperdicio, onCerrar }) {
  const consultas = useQueryClient();
  const anular = useMutation({
    mutationFn: (motivo) =>
      inventarioApi.anularDesperdicio(desperdicio.codigo, motivo),
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ["desperdicios"] });
      onCerrar();
    },
  });
  return (
    <Ventana
      titulo={"Anular desperdicio de " + desperdicio.material}
      ancho="max-w-lg"
      onCerrar={onCerrar}
    >
      <Anular
        texto="Anular"
        ayuda="El material vuelve al inventario."
        cargando={anular.isPending}
        error={anular.error}
        onAnular={(motivo) => anular.mutate(motivo)}
      />
    </Ventana>
  );
}
