import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import { tienePermiso, useSesion } from '../auth/useSesion'
import BuscadorProductoVenta from '../ventas/BuscadorProductoVenta'
import { productosApi } from './api'

const CAMPO = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'

const VACIO = { codigo: null, nombre: '', valorCm2: '', material: '', materialNombre: '', activo: true }

// Acabados (mate, brillante, laminado) con su valor por cm2 y el material que gastan; multiplicadores de precio
export default function AcabadosPagina() {
  const { data: sesion } = useSesion()
  const editable = tienePermiso(sesion, 'productos:item:gestionar')
  const acabados = useQuery({ queryKey: ['acabados'], queryFn: productosApi.acabados })
  const multiplicadores = useQuery({ queryKey: ['multiplicadores'], queryFn: productosApi.multiplicadores })

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Titulo descripcion="Lo que se le agrega a un trabajo por medida y los multiplicadores para elegir el precio">Acabados y multiplicadores</Titulo>
      <Link to="/productos" className="text-sm text-marca hover:underline">
        <i className="bi bi-arrow-left" /> Volver a productos
      </Link>
      {acabados.isPending ? <Cargando /> : acabados.isError ? <Alerta>{acabados.error.message}</Alerta> : <Acabados lista={acabados.data} editable={editable} />}
      {multiplicadores.isPending ? (
        <Cargando />
      ) : multiplicadores.isError ? (
        <Alerta>{multiplicadores.error.message}</Alerta>
      ) : (
        <Multiplicadores key={multiplicadores.data.multiplicadores.join(',')} inicial={multiplicadores.data.multiplicadores} editable={editable} />
      )}
    </div>
  )
}

function Acabados({ lista, editable }) {
  const consultas = useQueryClient()
  const [editando, setEditando] = useState(null)
  const guardar = useMutation({
    mutationFn: (a) => {
      const datos = { nombre: a.nombre, valorCm2: a.valorCm2 === '' ? null : Number(a.valorCm2), material: a.material || null, activo: a.activo }
      return a.codigo ? productosApi.actualizarAcabado(a.codigo, datos) : productosApi.crearAcabado(datos)
    },
    onSuccess: (respuesta) => {
      consultas.setQueryData(['acabados'], respuesta)
      setEditando(null)
    },
  })

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">Acabados</p>
          <p className="text-xs text-suave">Su valor por cm² se suma al del material. Si gasta otro material (el laminado gasta vinilo transparente) se descuenta de la misma medida.</p>
        </div>
        {editable && !editando && (
          <Boton variante="secundario" icono="bi-plus-lg" onClick={() => setEditando(VACIO)}>
            Nuevo acabado
          </Boton>
        )}
      </div>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {editando && <FormularioAcabado inicial={editando} guardando={guardar.isPending} onGuardar={(a) => guardar.mutate(a)} onCancelar={() => setEditando(null)} />}
      {lista.length === 0 ? (
        <p className="py-4 text-center text-sm text-suave">Todavía no hay acabados. Ejemplo: Mate, Brillante, Laminado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-superficie-alt text-left text-suave">
              <tr>
                <th className="px-3 py-2 font-medium">Acabado</th>
                <th className="px-3 py-2 text-right font-medium">Valor cm²</th>
                <th className="px-3 py-2 font-medium">Gasta además</th>
                <th className="px-3 py-2 font-medium">Estado</th>
                {editable && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {lista.map((a) => (
                <tr key={a.codigo}>
                  <td className="px-3 py-2">{a.nombre}</td>
                  <td className="px-3 py-2 text-right">{Number(a.valorCm2)}</td>
                  <td className="px-3 py-2">{a.materialNombre || <span className="text-suave">Nada</span>}</td>
                  <td className="px-3 py-2">{a.activo ? 'Activo' : 'Inactivo'}</td>
                  {editable && (
                    <td className="px-3 py-2 text-right">
                      <button type="button" onClick={() => setEditando({ ...a, valorCm2: String(Number(a.valorCm2)), material: a.material || '', materialNombre: a.materialNombre || '' })} className="text-marca hover:underline">
                        Cambiar
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function FormularioAcabado({ inicial, guardando, onGuardar, onCancelar }) {
  const consultas = useQueryClient()
  const [a, setA] = useState(inicial)

  async function elegirMaterial(codigo) {
    const producto = await consultas.fetchQuery({ queryKey: ['producto', codigo], queryFn: () => productosApi.obtener(codigo) })
    setA({ ...a, material: producto.codigo, materialNombre: producto.nombre })
  }

  return (
    <div className="flex flex-col gap-3 border border-borde p-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Nombre
          <input value={a.nombre} onChange={(e) => setA({ ...a, nombre: e.target.value })} maxLength={60} placeholder="Ej. Laminado" className={CAMPO} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Valor del cm²
          <input type="number" min="0" step="any" value={a.valorCm2} onChange={(e) => setA({ ...a, valorCm2: e.target.value })} placeholder="0 si no cobra aparte" className={CAMPO} />
        </label>
      </div>
      <div className="flex flex-col gap-1 text-sm">
        <span className="font-medium">Material que gasta además (opcional)</span>
        {a.material ? (
          <p>
            {a.materialNombre}
            <button type="button" onClick={() => setA({ ...a, material: '', materialNombre: '' })} className="ml-3 text-marca hover:underline">
              Quitar
            </button>
          </p>
        ) : (
          <BuscadorProductoVenta onElegir={elegirMaterial} />
        )}
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={a.activo} onChange={(e) => setA({ ...a, activo: e.target.checked })} className="accent-marca" />
        Activo
      </label>
      <div className="flex gap-2">
        <Boton onClick={() => onGuardar(a)} cargando={guardando}>
          Guardar
        </Boton>
        <Boton variante="secundario" onClick={onCancelar}>
          Cancelar
        </Boton>
      </div>
    </div>
  )
}

function Multiplicadores({ inicial, editable }) {
  const consultas = useQueryClient()
  const [texto, setTexto] = useState(inicial.map((m) => Number(m)).join(', '))
  const guardar = useMutation({
    mutationFn: () => {
      const lista = []
      for (const parte of texto.split(',')) {
        if (parte.trim() !== '') {
          lista.push(Number(parte.trim().replace('x', '')))
        }
      }
      return productosApi.guardarMultiplicadores(lista)
    },
    onSuccess: (respuesta) => consultas.setQueryData(['multiplicadores'], respuesta),
  })

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div>
        <p className="font-semibold">Multiplicadores</p>
        <p className="text-xs text-suave">En los productos por cm² que los usen, al cotizar se muestra la base multiplicada por cada uno para elegir el precio.</p>
      </div>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div className="flex flex-wrap items-center gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} disabled={!editable} placeholder="2, 3, 4, 5, 7, 8" className={CAMPO + ' w-64'} />
        {editable && (
          <Boton variante="secundario" onClick={() => guardar.mutate()} cargando={guardar.isPending}>
            Guardar
          </Boton>
        )}
      </div>
    </section>
  )
}
