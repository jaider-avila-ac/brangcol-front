import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router";
import Alerta from "../../components/ui/Alerta";
import Boton from "../../components/ui/Boton";
import Cargando from "../../components/ui/Cargando";
import Pestanas from "../../components/ui/Pestanas";
import Titulo from "../../components/ui/Titulo";
import { useDemora } from "../../components/ui/useDemora";
import Ventana from "../../components/ui/Ventana";
import { fecha, pesos } from "../../config/formato";
import { cuentasApi } from "./api";
import ClienteVenta from "./ClienteVenta";

const ESTADOS = [
  { id: "ABIERTA", texto: "Abiertas", icono: "bi-journal-text" },
  { id: "FACTURADA", texto: "Facturadas", icono: "bi-receipt" },
  { id: "ANULADA", texto: "Anuladas", icono: "bi-x-circle" },
];

// Cuentas de cobro de clientes que van sumando trabajos y abonos antes de facturar
export default function CuentasPagina() {
  const [estado, setEstado] = useState("ABIERTA");
  const [texto, setTexto] = useState("");
  const [abriendo, setAbriendo] = useState(false);
  const busqueda = useDemora(texto.trim());
  const cuentas = useQuery({
    queryKey: ["cuentas", estado, busqueda],
    queryFn: () => cuentasApi.listar(estado, busqueda),
  });

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Titulo descripcion="Cada cliente tiene una cuenta donde se suman sus trabajos y abonos. Se imprime como cuenta de cobro y se pasa a factura cuando se decida.">
        Cuentas abiertas
      </Titulo>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por cliente o número"
          className="w-full max-w-sm border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca"
        />
        <Boton icono="bi-plus-lg" onClick={() => setAbriendo(true)}>
          Abrir cuenta
        </Boton>
      </div>
      <Pestanas pestanas={ESTADOS} activa={estado} onCambiar={setEstado} />
      {cuentas.isPending ? (
        <Cargando />
      ) : cuentas.isError ? (
        <Alerta>{cuentas.error.message}</Alerta>
      ) : cuentas.data.length === 0 ? (
        <p className="py-6 text-center text-sm text-suave">
          No hay cuentas{" "}
          {ESTADOS.find((e) => e.id === estado).texto.toLowerCase()}
        </p>
      ) : (
        <div className="overflow-x-auto border border-borde bg-superficie">
          <table className="w-full text-sm">
            <thead className="bg-superficie-alt text-left text-suave">
              <tr>
                <th className="px-3 py-2 font-medium">Cuenta</th>
                <th className="px-3 py-2 font-medium">Cliente</th>
                <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">
                  Trabajos
                </th>
                <th className="px-3 py-2 text-right font-medium">Total</th>
                <th className="hidden px-3 py-2 text-right font-medium sm:table-cell">
                  Abonado
                </th>
                <th className="px-3 py-2 text-right font-medium">Falta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {cuentas.data.map((c) => (
                <tr key={c.codigo}>
                  <td className="px-3 py-2">
                    <Link
                      to={"/cuentas/" + c.codigo}
                      className="text-marca hover:underline"
                    >
                      {c.numero}
                    </Link>
                    <p className="text-xs text-suave">{fecha(c.fecha)}</p>
                  </td>
                  <td className="px-3 py-2">{c.cliente}</td>
                  <td className="hidden px-3 py-2 text-right sm:table-cell">
                    {c.trabajos}
                  </td>
                  <td className="px-3 py-2 text-right">{pesos(c.total)}</td>
                  <td className="hidden px-3 py-2 text-right sm:table-cell">
                    {pesos(c.abonado)}
                  </td>
                  <td className="px-3 py-2 text-right font-medium">
                    {c.estado === "ABIERTA" ? pesos(c.falta) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {abriendo && <VentanaAbrir onCerrar={() => setAbriendo(false)} />}
    </div>
  );
}

function VentanaAbrir({ onCerrar }) {
  const navegar = useNavigate();
  const [cliente, setCliente] = useState(null);
  const abrir = useMutation({
    mutationFn: () => cuentasApi.abrir(cliente.codigo, null),
    onSuccess: (cuenta) => navegar("/cuentas/" + cuenta.resumen.codigo),
  });
  return (
    <Ventana titulo="Abrir cuenta" ancho="max-w-lg" onCerrar={onCerrar}>
      <p className="text-sm text-suave">
        Si el cliente ya tiene una cuenta abierta, se abre esa.
      </p>
      {abrir.isError && <Alerta>{abrir.error.message}</Alerta>}
      <ClienteVenta
        cliente={cliente}
        ayuda="Busque el cliente por nombre o documento."
        onCambiar={setCliente}
      />
      <div className="flex gap-2">
        <Boton
          onClick={() => abrir.mutate()}
          cargando={abrir.isPending}
          disabled={!cliente}
        >
          Abrir
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  );
}
