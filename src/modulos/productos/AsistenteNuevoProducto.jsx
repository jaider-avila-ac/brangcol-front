import { catalogo } from '../../config/normalizar'
import Ayuda from '../../components/ui/Ayuda'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { productosApi } from './api'
import SelectorTipo from './SelectorTipo'
import SelectorUnidad from './SelectorUnidad'
import { nombreTipo } from './tipos'
import { useUnidades } from './useCatalogosProducto'
import { aPeticion, valoresIniciales } from './valoresProducto'

const PASOS = ['¿Qué es?', '¿Cómo se llama?', '¿En qué se mide?']

// Crear un producto paso a paso: una pregunta a la vez y nada marcado de antemano
export default function AsistenteNuevoProducto({ impuestos, tipoInicial }) {
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const unidades = useUnidades()
  const [paso, setPaso] = useState(0)
  const [tipo, setTipo] = useState(tipoInicial || '')
  const [seVende, setSeVende] = useState(null)
  const [bodega, setBodega] = useState(null)
  const [nombre, setNombre] = useState('')
  const [unidad, setUnidad] = useState(null)
  const [fraccion, setFraccion] = useState(false)

  const producto = tipo === 'SIMPLE'
  const tipoFinal = producto && seVende === false ? 'INSUMO' : tipo
  const llevaExistencias = tipoFinal === 'INSUMO' || tipoFinal === 'FABRICADO' || (tipoFinal === 'SIMPLE' && bodega === true)
  const listo = [tipo !== '' && (!producto || seVende === false || (seVende === true && bodega !== null)), nombre.trim() !== '', unidad !== null]

  const crear = useMutation({
    mutationFn: () => {
      const valores = { ...valoresIniciales(null, impuestos, null), tipo: tipoFinal, nombre: catalogo(nombre), unidad: unidad.codigo, permiteFraccion: fraccion, manejaInventario: llevaExistencias }
      return productosApi.crear(aPeticion(valores, impuestos))
    },
    onSuccess: (datos) => {
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.setQueryData(['producto', datos.codigo], datos)
      navegar('/productos/' + datos.codigo, { replace: true, state: { creado: true } })
    },
  })

  function elegirTipo(valor) {
    setTipo(valor)
    setSeVende(null)
    setBodega(null)
  }

  function elegirUnidad(u) {
    setUnidad(u)
    setFraccion(Boolean(u && u.permiteFraccion))
  }

  function siguiente() {
    if (listo[paso]) {
      setPaso(paso + 1)
    }
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <Link to="/productos" className="flex items-center gap-1 self-start text-sm text-tinta/55 hover:text-acento">
        <i className="ph-light ph-arrow-left" /> Productos
      </Link>
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-2xl font-semibold">{PASOS[paso]}</h1>
          <p className="text-sm text-tinta/55">
            Paso {paso + 1} de {PASOS.length}
          </p>
        </div>
        <div className="flex gap-1">
          {PASOS.map((p, i) => (
            <span key={p} className={'h-1 flex-1 ' + (i <= paso ? 'bg-marca' : 'bg-tinta/10')} />
          ))}
        </div>
      </div>

      {paso === 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="flex items-center text-sm text-tinta/55">
              Elija una opción <Ayuda tema="tipoProducto" />
            </p>
            <SelectorTipo valor={tipo} onCambiar={elegirTipo} />
          </div>
          {producto && (
            <Pregunta
              titulo="¿Se le vende al cliente?"
              ayuda="seVende"
              valor={seVende}
              onCambiar={(v) => {
                setSeVende(v)
                setBodega(null)
              }}
              si="Sí, se vende"
              no="No, solo se usa o se gasta"
            />
          )}
          {producto && seVende === true && (
            <Pregunta titulo="¿Se guarda en bodega?" ayuda="existencias" valor={bodega} onCambiar={setBodega} si="Sí, se guarda y se cuenta" no="No, se manda a hacer por pedido" />
          )}
        </section>
      )}

      {paso === 1 && (
        <section className="flex max-w-xl flex-col gap-2">
          <input
            autoFocus
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            onBlur={(e) => setNombre(catalogo(e.target.value))}
            onKeyDown={(e) => e.key === 'Enter' && siguiente()}
            maxLength={150}
            placeholder="Ej. Tarjetas de presentación x 1000"
            className="border border-tinta/10 bg-lienzo px-3 py-2.5 text-base outline-none focus:border-acento"
          />
          <p className="text-xs text-tinta/55">Como lo busca y lo ve el cliente en la factura.</p>
        </section>
      )}

      {paso === 2 && (
        <section className="flex flex-col gap-5">
          <p className="flex items-center text-sm text-tinta/55">
            Cómo se cuenta y cómo baja el inventario <Ayuda tema="seMideEn" />
          </p>
          <SelectorUnidad catalogo={unidades.data} valor={unidad ? unidad.codigo : ''} onCambiar={elegirUnidad} />
          {unidad && unidad.permiteFraccion && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={fraccion} onChange={(e) => setFraccion(e.target.checked)} className="accent-acento" />
              Se puede vender o gastar una parte (Ej. 0,5 {unidad.simbolo})
            </label>
          )}
          {unidad && <Resumen tipo={tipoFinal} seVende={seVende} bodega={llevaExistencias} nombre={catalogo(nombre)} unidad={unidad} />}
        </section>
      )}

      {crear.isError && <Alerta>{crear.error.message}</Alerta>}
      <div className="flex flex-wrap gap-2">
        {paso > 0 && (
          <Boton variante="secundario" icono="bi-arrow-left" onClick={() => setPaso(paso - 1)}>
            Atrás
          </Boton>
        )}
        {paso < PASOS.length - 1 ? (
          <Boton icono="bi-arrow-right" onClick={siguiente} disabled={!listo[paso]}>
            Siguiente
          </Boton>
        ) : (
          <Boton icono="bi-check-lg" onClick={() => crear.mutate()} disabled={!listo[paso]} cargando={crear.isPending}>
            Crear producto
          </Boton>
        )}
      </div>
    </div>
  )
}

// Una pregunta de si o no con las dos respuestas a la vista
function Pregunta({ titulo, ayuda, valor, onCambiar, si, no }) {
  const clase = (activo) => 'flex-1 border px-4 py-2.5 text-left text-sm ' + (activo ? 'border-acento bg-marca text-blanco' : 'border-tinta/10 bg-lienzo hover:border-acento')
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center text-sm font-medium">
        {titulo} <Ayuda tema={ayuda} />
      </p>
      <div className="flex max-w-xl flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => onCambiar(true)} className={clase(valor === true)}>
          {si}
        </button>
        <button type="button" onClick={() => onCambiar(false)} className={clase(valor === false)}>
          {no}
        </button>
      </div>
    </div>
  )
}

// Todo lo elegido, antes de crear
function Resumen({ tipo, seVende, bodega, nombre, unidad }) {
  const que = [nombreTipo(tipo)]
  if (tipo === 'SIMPLE' || tipo === 'INSUMO') {
    que.push(seVende ? 'se vende' : 'no se vende')
  }
  que.push(bodega ? 'se guarda en bodega' : 'no se guarda en bodega')
  return (
    <div className="flex flex-col gap-1 border-l-2 border-acento bg-lienzo px-4 py-3 text-sm">
      <p className="text-xs tracking-wider text-tinta/55 uppercase">Va a crear</p>
      <p className="font-medium">{nombre}</p>
      <p className="text-tinta/55">{que.join(' · ')}</p>
      <p className="text-tinta/55">Se mide en {unidad.nombre.toLowerCase()}</p>
      <p className="text-xs text-tinta/55">Precio, presentaciones y lo demás se completan después en su ficha.</p>
    </div>
  )
}
