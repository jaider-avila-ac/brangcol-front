export default function Seccion({ titulo, ayuda, children }) {
  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div>
        <p className="font-semibold">{titulo}</p>
        {ayuda && <p className="text-xs text-suave">{ayuda}</p>}
      </div>
      {children}
    </section>
  )
}
