import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { carteraApi } from '../cartera/api'
import { comprasApi } from '../compras/api'
import { empresaApi } from '../empresa/api'
import { reportesApi } from '../reportes/api'
import { cotizacionesApi, cuentasApi, ventasApi } from '../ventas/api'
import EstadoCuentaImpreso from './EstadoCuentaImpreso'
import Hoja from './Hoja'
import { deCotizacion, deCuenta, deOrden, deVenta } from './normalizar'
import ReciboImpreso from './ReciboImpreso'
import ReporteImpreso from './ReporteImpreso'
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

function leer(tipo, codigo, parametros) {
  if (tipo === 'reporte') {
    return reportesApi.generar(codigo, parametros.get('desde'), parametros.get('hasta'))
  }
  if (tipo === 'cotizacion') {
    return cotizacionesApi.obtener(codigo)
  }
  if (tipo === 'orden') {
    return comprasApi.orden(codigo)
  }
  if (tipo === 'cuenta') {
    return cuentasApi.obtener(codigo)
  }
  if (tipo === 'recibo') {
    return carteraApi.recibo(codigo)
  }
  if (tipo === 'estado-cuenta') {
    return carteraApi.estadoCuenta(codigo)
  }
  return ventasApi.obtener(codigo)
}

// Pagina sin menu, lista para imprimir o guardar en PDF desde el navegador
export default function ImprimirDocumento() {
  const { tipo, codigo } = useParams()
  const [parametros, setParametros] = useSearchParams()
  const formato = PAGINAS[parametros.get('formato')] ? parametros.get('formato') : 'CARTA'
  const plantilla = useQuery({ queryKey: ['documentos'], queryFn: empresaApi.documentos })
  const documento = useQuery({
    queryKey: [tipo, codigo, parametros.get('desde'), parametros.get('hasta')],
    queryFn: () => leer(tipo, codigo, parametros),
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
  const clasePapel = formato === 'TIRILLA' ? 'tirilla' : formato === 'MEDIA_CARTA' ? 'media' : 'carta'

  return (
    <div className="min-h-full bg-[#e4e8ee] py-6 print:bg-white print:py-0">
      <style>{PAGINAS[formato]}</style>
      <div className="mx-auto mb-4 flex max-w-3xl flex-wrap items-center justify-center gap-2 px-4 print:hidden">
        {FORMATOS.filter((f) => f.id !== 'TIRILLA' || (tipo !== 'reporte' && tipo !== 'estado-cuenta' && tipo !== 'orden')).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setParametros({ ...Object.fromEntries(parametros), formato: f.id, auto: '' })}
            className={'border px-3 py-1.5 text-sm ' + (f.id === formato ? 'border-[#1f3d6e] bg-[#1f3d6e] text-white' : 'border-[#cfd6e1] bg-white text-[#1e2531]')}
          >
            {f.texto}
          </button>
        ))}
        {tipo === 'cotizacion' && (
          <button
            type="button"
            onClick={() => setParametros({ ...Object.fromEntries(parametros), total: conTotal(documento.data, parametros) ? 'no' : 'si', auto: '' })}
            className="border border-[#cfd6e1] bg-white px-3 py-1.5 text-sm text-[#1e2531]"
          >
            {conTotal(documento.data, parametros) ? 'Ocultar el total' : 'Mostrar el total'}
          </button>
        )}
        <button type="button" onClick={() => window.print()} className="flex items-center gap-2 bg-[#1f3d6e] px-4 py-1.5 text-sm font-medium text-white">
          <i className="bi bi-printer" /> Imprimir o guardar PDF
        </button>
      </div>
      <div className={'doc-papel ' + clasePapel}>
        <Contenido tipo={tipo} datos={documento.data} plantilla={plantilla.data} formato={formato} conTotal={conTotal(documento.data, parametros)} />
      </div>
    </div>
  )
}

// En la cotizacion el total se puede ocultar al imprimir (?total=no) sin cambiar la cotizacion
function conTotal(datos, parametros) {
  if (parametros.get('total') === 'no') {
    return false
  }
  if (parametros.get('total') === 'si') {
    return true
  }
  return datos.mostrarTotal !== false
}

function Contenido({ tipo, datos, plantilla, formato, conTotal: total }) {
  if (tipo === 'reporte') {
    return <ReporteImpreso tabla={datos} plantilla={plantilla} media={formato === 'MEDIA_CARTA'} />
  }
  if (tipo === 'recibo') {
    return <ReciboImpreso recibo={datos} plantilla={plantilla} formato={formato} />
  }
  if (tipo === 'estado-cuenta') {
    return <EstadoCuentaImpreso estado={datos} plantilla={plantilla} media={formato === 'MEDIA_CARTA'} />
  }
  let documento
  if (tipo === 'cotizacion') {
    documento = { ...deCotizacion(datos), mostrarTotal: total }
  } else if (tipo === 'orden') {
    documento = deOrden(datos)
  } else if (tipo === 'cuenta') {
    documento = deCuenta(datos)
  } else {
    documento = deVenta(datos)
  }
  if (formato === 'TIRILLA') {
    return <Tirilla documento={documento} plantilla={plantilla} />
  }
  return <Hoja documento={documento} plantilla={plantilla} media={formato === 'MEDIA_CARTA'} />
}
