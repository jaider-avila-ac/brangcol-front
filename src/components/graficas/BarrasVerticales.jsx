import { useState } from 'react'
import { corto, tope } from './escala'

// Barras verticales de una o dos series (leyenda arriba cuando son dos).
// puntos: [{ clave, etiqueta, valores: [n, n?] }]; series: [{ nombre }]; formato(valor) para el detalle
export default function BarrasVerticales({ puntos, series, formato, alto = 180, destacarUltimo }) {
  const [activo, setActivo] = useState(null)
  let maximo = 0
  for (const p of puntos) {
    for (const v of p.valores) {
      maximo = Math.max(maximo, Number(v))
    }
  }
  const limite = tope(maximo)
  const guias = [limite, limite / 2, 0]
  const colores = ['var(--color-titulo)', 'var(--color-morado)']
  const varias = series.length > 1

  return (
    <div className="flex flex-col gap-2">
      {varias && (
        <div className="flex flex-wrap gap-4 text-xs text-tinta/55">
          {series.map((s, i) => (
            <span key={s.nombre} className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5" style={{ background: colores[i] }} />
              {s.nombre}
            </span>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <div className="flex flex-col justify-between text-right text-[10px] text-tinta/55" style={{ height: alto }}>
          {guias.map((g) => (
            <span key={g} className="leading-none">
              {corto(g)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="relative flex items-end" style={{ height: alto }} role="img" aria-label={series.map((s) => s.nombre).join(' y ')}>
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between" aria-hidden="true">
              {guias.map((g) => (
                <div key={g} className={'border-t ' + (g === 0 ? 'border-tinta/55' : 'border-tinta/10')} />
              ))}
            </div>
            {puntos.map((p, i) => (
              <div
                key={p.clave}
                className="relative flex h-full flex-1 items-end justify-center gap-0.5 px-[2px]"
                onMouseEnter={() => setActivo(i)}
                onMouseLeave={() => setActivo(null)}
              >
                {p.valores.map((v, s) => (
                  <div
                    key={s}
                    className="w-full max-w-7"
                    style={{
                      height: Math.max((Number(v) / limite) * 100, Number(v) > 0 ? 1 : 0) + '%',
                      background: colores[s],
                      opacity: destacarUltimo && i !== puntos.length - 1 && activo !== i ? 0.55 : 1,
                    }}
                  />
                ))}
                {activo === i && (
                  <div className="pointer-events-none absolute bottom-full z-10 mb-1 border border-tinta/10 bg-lienzo px-2 py-1 text-xs whitespace-nowrap shadow-md">
                    <p className="font-semibold">{p.etiqueta}</p>
                    {p.valores.map((v, s) => (
                      <p key={s} className="flex items-center gap-1.5">
                        {varias && <span className="inline-block h-2 w-2" style={{ background: colores[s] }} />}
                        {varias ? series[s].nombre + ': ' : ''}
                        {formato(v)}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="mt-1 flex text-[10px] text-tinta/55">
            {puntos.map((p) => (
              <span key={p.clave} className="flex-1 truncate text-center">
                {p.etiqueta}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
