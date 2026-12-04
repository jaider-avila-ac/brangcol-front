import { useState } from 'react'
import Alerta from './Alerta'
import Boton from './Boton'
import { CAMPO } from './estilosCampo'

// Boton de anular que pide el motivo antes de confirmar
export default function Anular({ texto, ayuda, cargando, error, onAnular }) {
  const [abierto, setAbierto] = useState(false)
  const [motivo, setMotivo] = useState('')

  if (!abierto) {
    return (
      <Boton variante="secundario" icono="bi-x-circle" onClick={() => setAbierto(true)}>
        {texto}
      </Boton>
    )
  }
  return (
    <section className="flex flex-col gap-3 caja">
      <p className="font-semibold">{texto}</p>
      {ayuda && <p className="text-sm text-negro/55">{ayuda}</p>}
      {error && <Alerta>{error.message}</Alerta>}
      <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder="¿Por qué se anula?" autoFocus className={CAMPO} />
      <div className="flex gap-2">
        <Boton cargando={cargando} disabled={motivo.trim().length < 5} onClick={() => onAnular(motivo)}>
          Confirmar
        </Boton>
        <Boton variante="secundario" onClick={() => setAbierto(false)}>
          Cancelar
        </Boton>
      </div>
    </section>
  )
}
