import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import { fechaHora } from '../../config/formato'
import { tesoreriaApi } from './api'
import ConteoCierre from './ConteoCierre'
import ResultadoCierre from './ResultadoCierre'

// Pantalla del cajero: abrir su turno con la base y cerrarlo contando el efectivo
export default function TurnoCaja() {
  const consultas = useQueryClient()
  const cajas = useQuery({ queryKey: ['turno', 'cajas'], queryFn: tesoreriaApi.cajasDeVenta })
  const [cerrando, setCerrando] = useState(null)
  const [resultado, setResultado] = useState(null)

  if (cajas.isPending) {
    return <Cargando />
  }
  if (cajas.isError) {
    return <Alerta>{cajas.error.message}</Alerta>
  }

  function alCerrar(datos) {
    setCerrando(null)
    setResultado(datos.turno)
    consultas.invalidateQueries({ queryKey: ['turno', 'cajas'] })
    consultas.invalidateQueries({ queryKey: ['turnos'] })
    consultas.invalidateQueries({ queryKey: ['cajas'] })
  }

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Titulo>Abra su turno con la base de efectivo y ciérrelo contando lo que hay en la caja.</Titulo>
      {resultado && <ResultadoCierre turno={resultado} />}
      {cajas.data.length === 0 && <Alerta tipo="info">No hay cajas de punto de venta. El administrador las crea en Cajas y bancos.</Alerta>}
      {cerrando ? (
        <ConteoCierre turno={cerrando} onCerrado={alCerrar} onCancelar={() => setCerrando(null)} />
      ) : (
        cajas.data.map((c) => (
          <TarjetaCaja
            key={c.caja}
            caja={c}
            onAbierto={() => {
              setResultado(null)
              consultas.invalidateQueries({ queryKey: ['turno', 'cajas'] })
            }}
            onCerrar={() => setCerrando(c.turno)}
          />
        ))
      )}
    </div>
  )
}

function TarjetaCaja({ caja, onAbierto, onCerrar }) {
  const [base, setBase] = useState('')
  const abrir = useMutation({ mutationFn: () => tesoreriaApi.abrirTurno(caja.caja, Number(base || 0)), onSuccess: onAbierto })

  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <p className="font-semibold">{caja.nombre}</p>
      {abrir.isError && <Alerta>{abrir.error.message}</Alerta>}
      {!caja.turno && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor={'base-' + caja.caja} className="text-sm font-medium">
              Base de efectivo
            </label>
            <CampoDinero
              id={'base-' + caja.caja}
              value={base}
              onChange={(e) => setBase(e.target.value)}
              placeholder="0"
              className="w-40 border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado"
            />
          </div>
          <Boton icono="bi-unlock" cargando={abrir.isPending} onClick={() => abrir.mutate()}>
            Abrir turno
          </Boton>
        </div>
      )}
      {caja.turno && caja.esMio && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            Su turno está abierto desde <strong>{fechaHora(caja.abiertoEn)}</strong>
          </p>
          <Boton variante="secundario" icono="bi-lock" onClick={onCerrar}>
            Cerrar turno
          </Boton>
        </div>
      )}
      {caja.turno && !caja.esMio && (
        <p className="text-sm text-negro/55">
          Abierta por {caja.cajero} desde {fechaHora(caja.abiertoEn)}
        </p>
      )}
    </section>
  )
}
