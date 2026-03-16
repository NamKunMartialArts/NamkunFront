import { useEffect, useState } from 'react'
import { FileText, File, Download, Search } from 'lucide-react'
import { documentService } from '../../services/index'
import { Spinner, EmptyState, Skeleton } from '../../components/ui/index'
import { fmtDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const CATEGORIES = [
  { key: 'reglamento', label: 'Reglamentos' },
  { key: 'normas', label: 'Normas Internas' },
  { key: 'programa_taekwondo', label: 'Programas de Taekwondo' },
  { key: 'programa_hapkido', label: 'Programas de Hapkido' },
  { key: 'programa_muaythai', label: 'Documentos de Muay Thai' },
  { key: 'circular',   label: 'Circulares'   },
  { key: 'otro',       label: 'Otro'       },
]

function fmtSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function StudentDocuments() {
  const [docs,    setDocs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('')
  const [search,  setSearch]  = useState('')

  useEffect(() => {
    documentService.getAll()
      .then(data => setDocs(data?.documents ?? []))
      .catch(() => toast.error('Error cargando documentos'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = docs.filter(d => {
    const matchCat    = !filter || d.category === filter
    const matchSearch = !search || d.title.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div className="space-y-6 slide-up max-w-3xl">
      <div className="page-header">
        <h1 className="page-title">Documentos</h1>
        <p className="page-subtitle">Archivos y recursos del gimnasio</p>
      </div>

      {/* Búsqueda */}
      <div className="relative max-w-md">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dojo-text/30" />
        <input type="text" className="input pl-10" placeholder="Buscar documento..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Filtros por categoría */}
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
          <EmptyState icon={FileText} title="Sin documentos" description="No hay documentos disponibles por el momento" />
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
                    <span className="text-dojo-text/40 text-xs capitalize">{CATEGORIES.find(c => c.key === doc.category)?.label ?? doc.category}</span>
                    <span className="text-dojo-text/30 text-xs font-mono">{fmtDate(doc.createdAt)}</span>
                  </div>
                  {doc.description && <p className="text-dojo-text/40 text-xs mt-1 truncate">{doc.description}</p>}
                </div>
                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" download
                  className="btn-secondary flex items-center gap-2 text-xs shrink-0">
                  <Download size={13} /> Descargar
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}