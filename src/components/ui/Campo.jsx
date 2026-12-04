export default function Campo({ etiqueta, error, registro, id, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-azul">
        {etiqueta}
      </label>
      <input
        id={id}
        className={
          'border bg-blanco px-3 py-2.5 text-sm outline-none hover:border-azul/30 focus:border-morado ' +
          (error ? 'border-morado' : 'border-azul/15')
        }
        {...registro}
        {...props}
      />
      {error && <span className="text-xs text-morado">{error}</span>}
    </div>
  )
}
