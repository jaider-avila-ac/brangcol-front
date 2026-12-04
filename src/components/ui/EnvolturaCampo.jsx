// Etiqueta arriba y mensaje de error abajo de cualquier campo de formulario
export default function EnvolturaCampo({ id, etiqueta, error, children }) {
  return (
    <div className="flex flex-col gap-1">
      {etiqueta && (
        <label htmlFor={id} className="text-sm font-medium text-titulo">
          {etiqueta}
        </label>
      )}
      {children}
      {error && <span className="text-xs text-acento">{error}</span>}
    </div>
  )
}
