import Logo, { Isotipo } from '../marca/Logo'

// Pantallas sin sesion (entrar, recuperar clave): la marca a la izquierda y el formulario limpio a la derecha
export default function PantallaPublica({ titulo, subtitulo, children }) {
  return (
    <div className="flex min-h-full bg-blanco">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-azul p-12 lg:flex">
        <div className="flex flex-col gap-2">
          <Logo fondo="oscuro" className="h-14 w-auto self-start" />
          <p className="pl-1 text-xs tracking-[0.25em] text-blanco/50 uppercase">Software control financiero</p>
        </div>
        <div className="relative z-10 flex max-w-md flex-col gap-5">
          <p className="text-4xl leading-tight font-light text-blanco">
            Las cuentas de su negocio, <span className="font-semibold text-turquesa">claras y en orden.</span>
          </p>
          <div className="h-0.5 w-14 bg-turquesa" />
          <p className="text-base text-blanco/60">Venda, cobre, compre y revise su inventario desde cualquier equipo.</p>
        </div>
        <p className="relative z-10 text-xs tracking-wide text-blanco/40">BrandingCol · Publicidad y Desarrollo UX/UI</p>
        <Isotipo fondo="oscuro" className="pointer-events-none absolute -right-24 -bottom-24 h-[26rem] w-auto opacity-[0.06]" />
      </aside>

      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <Logo className="h-11 w-auto self-start lg:hidden" />
          <div className="flex flex-col gap-1.5">
            <h1 className="text-3xl font-semibold text-azul">{titulo}</h1>
            {subtitulo && <p className="text-sm text-negro/55">{subtitulo}</p>}
          </div>
          <div className="flex flex-col gap-4">{children}</div>
        </div>
      </main>
    </div>
  )
}
