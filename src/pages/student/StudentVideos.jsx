import { useEffect, useState } from 'react'
import { Play, Video } from 'lucide-react'
import { videoService } from '../../services/index'
import { EmptyState, Skeleton, Modal } from '../../components/ui/index'
import { fmtDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { key: 'tecnica',     label: 'Técnicas'    },
  { key: 'competicion', label: 'Competición' },
  { key: 'examen',      label: 'Examen'      },
  { key: 'otro',        label: 'Otro'        },
]

const PLATFORM_STYLE = {
  youtube: { bg: 'bg-red-500/10',    color: 'text-red-400',  label: 'YouTube' },
  vimeo:   { bg: 'bg-blue-500/10',   color: 'text-blue-400', label: 'Vimeo'   },
  otro:    { bg: 'bg-dojo-muted/20', color: 'text-dojo-text/40', label: 'Vídeo' },
}

export default function StudentVideos() {
  const [videos,  setVideos]  = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('')
  const [playing, setPlaying] = useState(null)

  useEffect(() => {
    videoService.getAll()
      .then(data => setVideos(data?.videos ?? []))
      .catch(() => toast.error('Error cargando vídeos'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = videos.filter(v => !filter || v.category === filter)

  return (
    <div className="space-y-6 slide-up max-w-3xl">
      <div className="page-header">
        <h1 className="page-title">Vídeos</h1>
        <p className="page-subtitle">Contenido multimedia del gimnasio</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter('')}
          className={`px-3 py-1.5 rounded-lg text-xs transition-all ${!filter ? 'bg-dojo-red text-white' : 'bg-dojo-muted/20 text-dojo-text/60 hover:text-dojo-text'}`}>
          Todos
        </button>
        {CATEGORIES.map(cat => (
          <button key={cat.key} onClick={() => setFilter(cat.key)}
            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${filter === cat.key ? 'bg-dojo-red text-white' : 'bg-dojo-muted/20 text-dojo-text/60 hover:text-dojo-text'}`}>
            {cat.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Video} title="Sin vídeos" description="No hay vídeos disponibles por el momento" />
        ) : (
          <div className="divide-y divide-dojo-border/30">
            {filtered.map(v => {
              const plat = PLATFORM_STYLE[v.platform] ?? PLATFORM_STYLE.otro
              return (
                <div key={v._id} className="flex items-center gap-4 px-5 py-4 hover:bg-dojo-muted/5 transition-colors">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${plat.bg}`}>
                    <Play size={18} className={plat.color} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-dojo-light text-sm font-500 truncate">{v.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className={`text-xs font-mono ${plat.color}`}>{plat.label}</span>
                      <span className="text-dojo-text/40 text-xs capitalize">{CATEGORIES.find(c => c.key === v.category)?.label ?? v.category}</span>
                      <span className="text-dojo-text/30 text-xs font-mono">{fmtDate(v.createdAt)}</span>
                    </div>
                    {v.description && <p className="text-dojo-text/40 text-xs mt-1 truncate">{v.description}</p>}
                  </div>
                  <button onClick={() => setPlaying(v)}
                    className="btn-primary text-xs flex items-center gap-1.5 shrink-0">
                    <Play size={12} /> Ver vídeo
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <Modal open={!!playing} onClose={() => setPlaying(null)} title={playing?.title ?? ''} size="lg">
        {playing && (
          <>
            <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
              <iframe
                src={playing.url}
                className="w-full h-full"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                title={playing.title}
              />
            </div>
            {playing.description && (
              <p className="text-dojo-text/60 text-sm mt-4">{playing.description}</p>
            )}
          </>
        )}
      </Modal>
    </div>
  )
}