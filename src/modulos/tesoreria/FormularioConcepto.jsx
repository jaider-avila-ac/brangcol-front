import { catalogo } from '../../config/normalizar'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { tesoreriaApi } from './api'
import BuscadorCuentaContable from './BuscadorCuentaContable'

// Crear una categoria o un concepto (con su cuenta contable), o editar uno existente
export default function FormularioConcepto({ concepto, tipo, categorias, onListo }) {
  const consultas = useQueryClient()
  const [datos, setDatos] = useState({
    nombre: concepto ? concepto.nombre : '',
    esAgrupador: concepto ? concepto.esAgrupador : false,
    padre: concepto ? concepto.padre || '' : '',
    cuentaContable: concepto ? concepto.cuentaContable || '' : '',
    cuentaNombre: concepto ? concepto.cuentaContableNombre || '' : '',
    activo: concepto ? concepto.activo : true,
  })
  const guardar = useMutation({
    mutationFn: () => {
      const cuerpo = { nombre: datos.nombre, tipo, padre: datos.padre, esAgrupador: datos.esAgrupador, cuentaContable: datos.cuentaContable, activo: datos.activo }
      return concepto ? tesoreriaApi.actualizarConcepto(concepto.codigo, cuerpo) : tesoreriaApi.crearConcepto(cuerpo)
    },
    onSuccess: (lista) => {
      consultas.setQueryData(['conceptos'], lista)
      onListo()
    },
  })
  const cambiar = (campo, valor) => setDatos({ ...datos, [campo]: valor })
  const clase = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <p className="font-semibold">{concepto ? 'Editar ' + concepto.nombre : tipo === 'INGRESO' ? 'Nuevo ingreso' : 'Nuevo gasto'}</p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {!concepto && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={datos.esAgrupador} onChange={(e) => cambiar('esAgrupador', e.target.checked)} className="accent-marca" />
          Es una categoría para agrupar otros conceptos (ej. Servicios públicos)
        </label>
      )}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Nombre
          <input
            value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)}
            onBlur={(e) => cambiar('nombre', catalogo(e.target.value))}
            maxLength={80}
            placeholder={tipo === 'INGRESO' ? 'Ej. Venta de reciclaje' : 'Ej. Aseo'}
            className={clase}
          />
        </label>
        {!datos.esAgrupador && !concepto && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Categoría
            <select value={datos.padre} onChange={(e) => cambiar('padre', e.target.value)} className={clase}>
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        {!datos.esAgrupador && (
          <div className="flex flex-col gap-1 text-sm font-medium">
            Cuenta contable
            <BuscadorCuentaContable valor={datos.cuentaContable} nombre={datos.cuentaNombre} onElegir={(c) => setDatos({ ...datos, cuentaContable: c.codigo, cuentaNombre: c.nombre })} />
          </div>
        )}
      </div>
      {concepto && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={datos.activo} onChange={(e) => cambiar('activo', e.target.checked)} className="accent-marca" />
          Activo
        </label>
      )}
      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={guardar.isPending} onClick={() => guardar.mutate()}>
          Guardar
        </Boton>
        <Boton variante="secundario" onClick={onListo}>
          Cancelar
        </Boton>
      </div>
    </section>
  )
}
