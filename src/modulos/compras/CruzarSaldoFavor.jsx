import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { pesos } from '../../config/formato'
import { comprasApi } from './api'

// Si la empresa tiene saldo a favor con el proveedor (anticipos o devoluciones), se usa para bajar esta deuda
export default function CruzarSaldoFavor({ compra, onListo }) {
  const cuenta = useQuery({ queryKey: ['cuenta-proveedor', compra.proveedorCodigo], queryFn: () => comprasApi.cuentaProveedor(compra.proveedorCodigo) })
  const [valor, setValor] = useState('')
  const cruzar = useMutation({
    mutationFn: () => comprasApi.usarSaldoFavor(compra.codigo, Number(valor)),
    onSuccess: (datos) => {
      setValor('')
      cuenta.refetch()
      onListo(datos)
    },
  })
  const disponible = cuenta.data ? Number(cuenta.data.saldoFavor) : 0
  if (disponible <= 0) {
    return null
  }
  const maximo = Math.min(disponible, Number(compra.saldo))

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <p className="font-semibold">Usar saldo a favor</p>
      <p className="text-sm text-suave">Tiene {pesos(disponible)} a favor con este proveedor.</p>
      {cruzar.isError && <Alerta>{cruzar.error.message}</Alerta>}
      <div className="flex flex-wrap items-center gap-2">
        <CampoDinero
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          placeholder={String(maximo)}
          className="w-40 border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca"
        />
        <Boton variante="secundario" onClick={() => setValor(String(maximo))}>
          Todo
        </Boton>
        <Boton cargando={cruzar.isPending} disabled={!(Number(valor) > 0)} onClick={() => cruzar.mutate()}>
          Cruzar
        </Boton>
      </div>
    </section>
  )
}
