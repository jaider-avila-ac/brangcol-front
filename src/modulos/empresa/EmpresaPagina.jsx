import { useState } from 'react'
import Pestanas from '../../components/ui/Pestanas'
import Titulo from '../../components/ui/Titulo'
import { tienePermiso, useSesion } from '../auth/useSesion'
import ConfiguracionEmpresa from './ConfiguracionEmpresa'
import DatosEmpresa from './DatosEmpresa'
import DocumentosEmpresa from './DocumentosEmpresa'
import Numeraciones from './Numeraciones'
import Sedes from './Sedes'

const PESTANAS = [
  { id: 'datos', texto: 'Datos', icono: 'bi-building' },
  { id: 'sedes', texto: 'Sedes', icono: 'bi-geo-alt' },
  { id: 'documentos', texto: 'Documentos', icono: 'bi-file-earmark-text' },
  { id: 'numeraciones', texto: 'Numeraciones', icono: 'bi-123' },
  { id: 'configuracion', texto: 'Configuración', icono: 'bi-sliders' },
]

export default function EmpresaPagina() {
  const [activa, setActiva] = useState('datos')
  const { data: sesion } = useSesion()
  const puedeEditar = tienePermiso(sesion, 'plataforma:empresa:editar')

  return (
    <>
      <Titulo descripcion="Datos de la empresa, sedes, documentos impresos, numeraciones y configuración general">Empresa</Titulo>
      <Pestanas pestanas={PESTANAS} activa={activa} onCambiar={setActiva} />
      {activa === 'datos' && <DatosEmpresa puedeEditar={puedeEditar} />}
      {activa === 'sedes' && <Sedes puedeEditar={puedeEditar} />}
      {activa === 'documentos' && <DocumentosEmpresa puedeEditar={puedeEditar} />}
      {activa === 'numeraciones' && <Numeraciones puedeEditar={tienePermiso(sesion, 'numeracion:numeracion:gestionar')} />}
      {activa === 'configuracion' && <ConfiguracionEmpresa puedeEditar={puedeEditar} />}
    </>
  )
}
