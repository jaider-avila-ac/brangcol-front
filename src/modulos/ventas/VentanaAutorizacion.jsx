import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { ventasApi } from './api'

const CAMPO = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

// Quien puede autorizar escribe aqui su correo y clave; la autorizacion sirve para guardar este documento
export default function VentanaAutorizacion({ onAutorizado, onCerrar }) {
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const autorizar = useMutation({ mutationFn: () => ventasApi.autorizar(correo.trim(), contrasena), onSuccess: onAutorizado })

  return (
    <Ventana titulo="Autorizar precio" ancho="max-w-md" onCerrar={onCerrar}>
      <p className="text-sm text-suave">Quien puede autorizar precios escribe su correo y su clave. Sirve para guardar este documento en los próximos 15 minutos.</p>
      {autorizar.isError && <Alerta>{autorizar.error.message}</Alerta>}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          autorizar.mutate()
        }}
        className="flex flex-col gap-3"
      >
        <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="Correo de quien autoriza" autoComplete="off" autoFocus className={CAMPO} />
        <input type="password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} placeholder="Clave" autoComplete="new-password" className={CAMPO} />
        <div className="flex gap-2">
          <Boton type="submit" cargando={autorizar.isPending} disabled={!correo.trim() || !contrasena}>
            Autorizar
          </Boton>
          <Boton variante="secundario" onClick={onCerrar}>
            Cancelar
          </Boton>
        </div>
      </form>
    </Ventana>
  )
}
