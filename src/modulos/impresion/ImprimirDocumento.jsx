import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { empresaApi } from '../empresa/api'
import { cotizacionesApi, ventasApi } from '../ventas/api'
import Hoja from './Hoja'
import { deCotizacion, deVenta } from './normalizar'
import Tirilla from './Tirilla'
import './impresion.css'

const PAGINAS = {
  TIRILLA: '@page { size: 80mm auto; margin: 3mm 4mm; }',
  MEDIA_CARTA: '@page { size: 139.7mm 215.9mm; margin: 7mm 8mm; }',
  CARTA: '@page { size: letter; margin: 10mm 12mm; }',
}

const FORMATOS = [
  { id: 'TIRILLA', texto: 'Tirilla' },
  { id: 'MEDIA_CARTA', texto: 'Media carta' },
  { id: 'CARTA', texto: 'Carta' },
]

// Pagina sin menu, lista para imprimir o guardar en PDF desde el navegador
export default function ImprimirDocumento() {
  const { tipo, codigo } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const formato = PAGINAS[parametros.get('formato')] ? parametros.get('formato') : 'CARTA'
  const plantilla = useQuery({ queryKey: ['documentos'], queryFn: empresaApi.documentos })
  const documento = useQuery({
    queryKey: [tipo, codigo],
    queryFn: () => (tipo === 'cotizacion' ? cotizacionesApi.obtener(codigo) : ventasApi.obtener(codigo)),
  })
  const impreso = useRef(false)
  const listo = plantilla.data && documento.data

  useEffect(() => {
    if (!listo || impreso.current || parametros.get('auto') !== '1') {
      return
    }
    impreso.current = true
    // Espera a que carguen las imagenes del logo y el membrete
    const espera = setTimeout(() => window.print(), 600)
    return () => clearTimeout(espera)
  }, [listo, parametros])

  if (plantilla.isPending || documento.isPending) {
    return <Cargando />
  }
  if (plantilla.isError || documento.isError) {
    return (
      <div className="p-6">
        <Alerta>{(plantilla.error || documento.error).message}</Alerta>
      </div>
    )
  }
  const datos = tipo === 'cotizacion' ? deCotizacion(documento.data) : deVenta(documento.data)
  const clasePapel = formato === 'TIRILLA' ? 'tirilla' : formato === 'MEDIA_CARTA' ? 'media' : 'carta'

  return (
    <div className="min-h-full bg-[#e4e8ee] py-6 print:bg-white print:py-0">
      <style>{PAGINAS[formato]}</style>
      <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-center gap-2 px-4 print:hidden">
        {FORMATOS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setParametros({ formato: f.id })}
            className={'border px-3 py-1.5 text-sm ' + (f.id === formato ? 'border-[#1f3d6e] bg-[#1f3d6e] text-white' : 'border-[#cfd6e1] bg-white text-[#1e2531]')}
          >
            {f.texto}
          </button>
        ))}
        <button type="button" onClick={() => window.print()} className="flex items-center gap-2 bg-[#1f3d6e] px-4 py-1.5 text-sm font-medium text-white">
          <i className="bi bi-printer" /> Imprimir o guardar PDF
        </button>
      </div>
      <div className={'doc-papel ' + clasePapel}>
        {formato === 'TIRILLA' ? <Tirilla documento={datos} plantilla={plantilla.data} /> : <Hoja documento={datos} plantilla={plantilla.data} media={formato === 'MEDIA_CARTA'} />}
      </div>
    </div>
  )
}
