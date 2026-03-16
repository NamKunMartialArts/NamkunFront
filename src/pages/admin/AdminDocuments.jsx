import { useEffect, useState, useCallback } from 'react'
import { Upload, Trash2, FileText, File, Download, Plus, Search } from 'lucide-react'
import { documentService } from '../../services/index'
import {
  SectionHeader, Modal, Spinner, EmptyState, ConfirmDialog, Skeleton
} from '../../components/ui/index'
import { fmtDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { key: 'reglamento', label: 'Reglamentos'  },
  { key: 'normas', label: 'Normas Internas'  },
  { key: 'programa_taekwondo', label: 'Programas de Taekwondo'  },
  { key: 'programa_hapkido', label: 'Programas de Hapkido'  },
  { key: 'programa_muaythai', label: 'Documentos de Muay Thai' },
  { key: 'circular',   label: 'Circulares'    },
  { key: 'otro',       label: 'Otro'        },
]

function fmtSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function AdminDocuments() {
  const [docs,      setDocs]      = useState([])
  const [loading,   setLoading]   = useState(true)
  const [uploading, setUploading] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const [filter,    setFilter]    = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await documentService.getAll()
      setDocs(data?.documents ?? [])
    } catch { toast.error('Error cargando documentos') }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    try {
      await documentService.delete(id)
      toast.success('Documento eliminado')
      load()
    } catch { toast.error('Error al eliminar') }
  }

  const filtered = docs.filter(d =>
    !filter || d.title.toLowerCase().includes(filter.toLowerCase()) ||
    d.category === filter
  )

  return (
    <div className="space-y-6 slide-up">
      <SectionHeader
        title="Documentos"
        subtitle="Archivos disponibles para los alumnos"
        action={
          <button onClick={() => setUploading(true)} className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Subir documento
          </button>
        }
      />

      {/* Filtros */}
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

      {/* Lista */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={FileText} title="Sin documentos" description="Sube el primer documento con el botón de arriba" />
        ) : (
          <div className="divide-y divide-dojo-border/30">
            {filtered.map(doc => (
              <div key={doc._id} className="flex items-center gap-4 px-5 py-4 hover:bg-dojo-muted/5 transition-colors">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${doc.fileType === 'pdf' ? 'bg-red-500/10' : 'bg-blue-500/10'}`}>
                  {doc.fileType === 'pdf'
                    ? <FileText size={18} className="text-red-400" />
                    : <File size={18} className="text-blue-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-dojo-light text-sm font-500 truncate">{doc.title}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-dojo-text/40 text-xs font-mono uppercase">{doc.fileType}</span>
                    <span className="text-dojo-text/40 text-xs font-mono">{fmtSize(doc.fileSize)}</span>
                    <span className="text-dojo-text/40 text-xs font-mono capitalize">{CATEGORIES.find(c => c.key === doc.category)?.label ?? doc.category}</span>
                    <span className="text-dojo-text/30 text-xs font-mono">{fmtDate(doc.createdAt)}</span>
                  </div>
                  {doc.description && <p className="text-dojo-text/40 text-xs mt-1 truncate">{doc.description}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer"
                    className="btn-ghost p-1.5 text-dojo-text/40 hover:text-dojo-gold" title="Descargar">
                    <Download size={15} />
                  </a>
                  <button onClick={() => setConfirmId(doc._id)}
                    className="btn-ghost p-1.5 text-dojo-text/40 hover:text-dojo-red" title="Eliminar">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <UploadModal open={uploading} onClose={() => setUploading(false)} onRefresh={load} />

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={() => { handleDelete(confirmId); setConfirmId(null) }}
        title="Eliminar documento"
        description="¿Eliminar este documento? Se borrará permanentemente de Cloudinary."
        confirmLabel="Eliminar"
        variant="danger"
      />
    </div>
  )
}

// ─── UPLOAD MODAL ─────────────────────────────────────────────────────────────
function UploadModal({ open, onClose, onRefresh }) {
  const [form,    setForm]    = useState({ title: '', description: '', category: 'otro' })
  const [file,    setFile]    = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (open) { setForm({ title: '', description: '', category: 'otro' }); setFile(null) }
  }, [open])

  const set = f => e => setForm(prev => ({ ...prev, [f]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    if (!file) return toast.error('Selecciona un archivo')
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file',        file)
      fd.append('title',       form.title)
      fd.append('description', form.description)
      fd.append('category',    form.category)
      await documentService.upload(fd)
      toast.success('Documento subido correctamente')
      onRefresh(); onClose()
    } catch (err) {
      toast.error(err.response?.data?.message ?? 'Error al subir el documento')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onClose={onClose} title="Subir documento" size="md">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Título *</label>
          <input className="input" value={form.title} onChange={set('title')} required placeholder="Ej: Reglamento competición 2025" />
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
        <div>
          <label className="label">Archivo (PDF o DOCX, máx 20MB) *</label>
          <label className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 border-dashed cursor-pointer transition-colors
            ${file ? 'border-dojo-red/50 bg-dojo-red/5' : 'border-dojo-border hover:border-dojo-border/60'}`}>
            <Upload size={18} className="text-dojo-text/40 shrink-0" />
            <span className="text-sm text-dojo-text/60 truncate">
              {file ? file.name : 'Haz clic para seleccionar archivo'}
            </span>
            <input type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden" onChange={e => setFile(e.target.files[0] ?? null)} />
          </label>
          {file && (
            <p className="text-xs text-dojo-text/40 font-mono mt-1">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          )}
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading && <Spinner size="sm" />} Subir
          </button>
        </div>
      </form>
    </Modal>
  )
}