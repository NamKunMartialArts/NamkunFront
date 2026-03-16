import { useState } from 'react'
import { X, Info } from 'lucide-react'

export default function DemoBanner() {
  const [dismissed, setDismissed] = useState(false)

  // Mostrar solo si la URL contiene 'demo'
  const isDemo = window.location.hostname.includes('demo')
  if (!isDemo || dismissed) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-dojo-gold/90 backdrop-blur-sm border-b border-dojo-gold text-dojo-black px-4 py-2.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <Info size={15} className="shrink-0" />
        <p className="text-xs font-500 truncate">
          <span className="font-700">Modo demo</span>
          {' — '}
          <span className="opacity-80">Admin:</span> admin@demo.com · Demo1234
          <span className="mx-2 opacity-40">|</span>
          <span className="opacity-80">Alumno:</span> carlos@demo.com · Demo1234
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="shrink-0 p-1 rounded hover:bg-black/10 transition-colors"
      >
        <X size={14} />
      </button>
    </div>
  )
}