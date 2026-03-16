import { useEffect, useState, useCallback } from 'react'
import { Plus, Trash2, Video, Youtube, Play } from 'lucide-react'
import { videoService } from '../../services/index'
import { SectionHeader, Modal, Spinner, EmptyState, ConfirmDialog, Skeleton } from '../../components/ui/index'
import { fmtDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { key: 'tecnica',     label: 'Técnicas'    },
  { key: 'competicion', label: 'Competición' },
  { key: 'examen',      label: 'Examen'      },
  { key: 'otro',        label: 'Otro'        },
]

const PLATFORM_ICON = {
  youtube: { bg: 'bg-red-500/10',  color: 'text-red-400',  label: 'YouTube' },
  vimeo:   { bg: 'bg-blue-500/10', color: 'text-blue-400', label: 'Vimeo'   },
  otro:    { bg: 'bg-dojo-muted/20', color: 'text-dojo-text/40', label: 'Enlace' },
}

export default function AdminVideos() {
  const [videos,    setVideos]    = useState([])
  const [loading,   setLoading]   = useState(true)
  const [adding,    setAdding]    = useState(false)
  const [preview,   setPreview]   = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [filter,    setFilter]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await videoService.getAll()
      setVideos(data?.videos ?? [])
    } catch { toast.error('Error cargando vídeos') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    try {
      await videoService.delete(id)
      toast.success('Vídeo eliminado')
      load()
    } catch { toast.error('Error al eliminar') }
  }

  const filtered = videos.filter(v => !filter || v.category === filter)

  return (
    <div className="space-y-6 slide-up">
      <SectionHeader
        title="Vídeos"
        subtitle="Enlaza vídeos de YouTube o Vimeo para los alumnos"
        action={
          <button onClick={() => setAdding(true)} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Añadir vídeo
          </button>
        }
      />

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
          <EmptyState icon={Video} title="Sin vídeos" description="Añade el primer vídeo con el botón de arriba" />
        ) : (
          <div className="divide-y divide-dojo-border/30">
            {filtered.map(v => {
              const plat = PLATFORM_ICON[v.platform] ?? PLATFORM_ICON.otro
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
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setPreview(v)}
                      className="btn-secondary text-xs flex items-center gap-1">
                      <Play size={12} /> Ver
                    </button>
                    <button onClick={() => setConfirmId(v._id)}
                      className="btn-ghost p-1.5 text-dojo-text/40 hover:text-dojo-red">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <AddVideoModal open={adding} onClose={() => setAdding(false)} onRefresh={load} />

      {/* Preview modal */}
      <Modal open={!!preview} onClose={() => setPreview(null)} title={preview?.title ?? ''} size="lg">
        {preview && (
          <div className="aspect-video w-full rounded-lg overflow-hidden bg-black">
            <iframe
              src={preview.url}
              className="w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title={preview.title}
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={() => { handleDelete(confirmId); setConfirmId(null) }}
        title="Eliminar vídeo"
        description="¿Eliminar este vídeo? Solo se elimina el enlace, no el vídeo original."
        confirmLabel="Eliminar"
        variant="danger"
      />
    </div>
  )
}

function AddVideoModal({ open, onClose, onRefresh }) {
  const [form,    setForm]    = useState({ title: '', description: '', url: '', category: 'otro' })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) setForm({ title: '', description: '', url: '', category: 'otro' })
  }, [open])

  const set = f => e => setForm(prev => ({ ...prev, [f]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await videoService.create(form)
      toast.success('Vídeo añadido correctamente')
      onRefresh(); onClose()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al añadir el vídeo')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Añadir vídeo" size="md">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Título *</label>
          <input className="input" value={form.title} onChange={set('title')} required placeholder="Ej: Técnica de patada circular" />
        </div>
        <div>
          <label className="label">URL del vídeo *</label>
          <input className="input" value={form.url} onChange={set('url')} required
            placeholder="https://www.youtube.com/watch?v=... o https://vimeo.com/..." />
          <p className="text-dojo-text/40 text-xs mt-1">Compatible con YouTube y Vimeo</p>
        </div>
        <div>
          <label className="label">Categoría</label>
          <select className="input" value={form.category} onChange={set('category')}>
            {CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Descripción</label>
          <textarea className="input resize-none" rows={2} value={form.description} onChange={set('description')} placeholder="Opcional..." />
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading && <Spinner size="sm" />} Añadir
          </button>
        </div>
      </form>
    </Modal>
  )
}