import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { api } from '../../api/cliente'
import { fechaHora } from '../../config/formato'
import { useClicFuera } from './useClicFuera'

const CLAVE = ['notificaciones']

// Campana: avisos de nuevas ventas y cotizaciones (se revisa cada minuto)
export default function Notificaciones() {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef(null)
  const navegar = useNavigate()
  const consultas = useQueryClient()
  useClicFuera(contenedor, () => setAbierto(false))
  const bandeja = useQuery({ queryKey: CLAVE, queryFn: () => api.get('/notificaciones'), refetchInterval: 60 * 1000 })
  const leidas = useMutation({ mutationFn: () => api.post('/notificaciones/leidas'), onSuccess: (datos) => consultas.setQueryData(CLAVE, datos) })
  const noLeidas = bandeja.data ? bandeja.data.noLeidas : 0
  const lista = bandeja.data ? bandeja.data.notificaciones : []

  function abrir() {
    setAbierto(!abierto)
    if (!abierto && noLeidas > 0) {
      leidas.mutate()
    }
  }

  return (
    <div className="relative" ref={contenedor}>
      <button type="button" onClick={abrir} title="Notificaciones" className="relative flex h-10 w-10 items-center justify-center text-lg text-suave hover:bg-superficie-alt hover:text-texto">
        <i className="bi bi-bell" />
        {noLeidas > 0 && (
          <span className="absolute top-1.5 right-1 flex h-4 min-w-4 items-center justify-center bg-marca px-1 text-[10px] font-semibold text-sobre-marca">{noLeidas > 9 ? '9+' : noLeidas}</span>
        )}
      </button>
      {abierto && (
        <div className="absolute right-0 z-40 mt-1 w-80 border border-borde bg-superficie shadow-lg">
          <p className="border-b border-borde px-4 py-3 text-sm font-semibold">Notificaciones</p>
          {lista.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-sm text-suave">
              <i className="bi bi-bell-slash text-2xl" />
              No tiene notificaciones
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-borde overflow-y-auto">
              {lista.map((n) => (
                <li key={n.codigo}>
                  <button
                    type="button"
                    onClick={() => {
                      setAbierto(false)
                      if (n.enlace) {
                        navegar(n.enlace)
                      }
                    }}
                    className={'flex w-full flex-col gap-0.5 px-4 py-2.5 text-left text-sm hover:bg-superficie-alt ' + (n.leida ? '' : 'border-l-4 border-l-marca')}
                  >
                    <span className="font-medium">{n.titulo}</span>
                    <span className="text-xs">{n.mensaje}</span>
                    <span className="text-xs text-suave">{fechaHora(n.creadaEn)}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
