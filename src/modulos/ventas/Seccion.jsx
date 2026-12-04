export default function Seccion({ titulo, ayuda, children }) {
  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <div>
        <p className="font-semibold">{titulo}</p>
        {ayuda && <p className="text-xs text-negro/55">{ayuda}</p>}
      </div>
      {children}
    </section>
  )
}
