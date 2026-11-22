import { rutaArchivo } from './archivo'

// Datos de la empresa una sola vez: si hay membrete, el membrete ya los trae
export default function EmpresaDocumento({ plantilla }) {
  if (plantilla.membreteEncabezado) {
    return <img src={rutaArchivo(plantilla.membreteEncabezado)} alt="" className="doc-membrete" />
  }
  return (
    <div className="flex items-start gap-3">
      {plantilla.logo && <img src={rutaArchivo(plantilla.logo)} alt="" className="doc-logo" />}
      <div className="doc-empresa">
        <p className="razon">{plantilla.nombreComercial || plantilla.razonSocial}</p>
        {plantilla.nombreComercial && plantilla.nombreComercial !== plantilla.razonSocial && <p>{plantilla.razonSocial}</p>}
        {plantilla.documento && <p>{plantilla.documento}</p>}
        <p className="doc-suave">{[plantilla.direccion, plantilla.municipio].filter(Boolean).join(', ')}</p>
        <p className="doc-suave">{[plantilla.telefono, plantilla.correo].filter(Boolean).join(' · ')}</p>
      </div>
    </div>
  )
}
