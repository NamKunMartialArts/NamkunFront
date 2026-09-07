import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { dashboardService, studentService } from '../../services/index'
import { StatCard, CardSkeleton, BeltBadge, StatusBadge, Avatar } from '../../components/ui/index'
import { fmtDate, fmtMonth, fmtCurrency, getMartialArtLabel, BELT_ORDER } from '../../utils/helpers'
import { CreditCard, Calendar, Award, Clock, ShoppingBag } from 'lucide-react'

const CHARGE_LABELS = {
  material:    'Material',
  inscripcion: 'Inscripción',
  licencia:    'Licencia',
  evento:      'Evento',
  otro:        'Otro',
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const [profile,   setProfile]   = useState(null)
  const [dashboard, setDashboard] = useState(null)
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const prof = await studentService.getMyProfile()
        const studentData = prof?.profile ?? prof?.student ?? prof
        setProfile(studentData)

        const studentId = studentData?._id
        if (studentId) {
          const dash = await dashboardService.getStudentDashboard(studentId)
          setDashboard(dash?.data ?? dash)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="space-y-6">
      <div className="page-header"><div className="h-10 w-64 bg-dojo-muted/20 rounded animate-pulse" /></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({length:4}).map((_,i) => <CardSkeleton key={i} />)}
      </div>
    </div>
  )

  const belt    = profile?.cinturonActual ?? 'blanco'
  const beltIdx = BELT_ORDER.indexOf(belt)
  const nextBelt = beltIdx < BELT_ORDER.length - 1 ? BELT_ORDER[beltIdx + 1] : null

  const payments = Array.isArray(dashboard?.pagos)
    ? dashboard.pagos
    : Array.isArray(dashboard?.payments)
      ? dashboard.payments
      : []

  const charges = Array.isArray(dashboard?.cargos)
    ? dashboard.cargos
    : Array.isArray(dashboard?.charges)
      ? dashboard.charges
      : []

  const events = Array.isArray(dashboard?.eventos)
    ? dashboard.eventos
    : Array.isArray(dashboard?.events)
      ? dashboard.events
      : []

  // Total pendiente = mensualidades + cargos sin pagar
  const pendingPayments = payments.filter(p => !p.paid)
  const pendingCharges  = charges.filter(c => !c.paid)
  const totalPendiente  = [
    ...pendingPayments.map(p => p.amount),
    ...pendingCharges.map(c => c.amount)
  ].reduce((sum, a) => sum + a, 0)

  const pendingCount = pendingPayments.length + pendingCharges.length

  return (
    <div className="space-y-8 slide-up">
      {/* Header */}
      <div className="page-header flex items-center gap-4">
        <Avatar src={profile?.foto} name={profile?.fullName} size="xl" />
        <div>
          <h1 className="page-title">{profile?.fullName ?? user?.email}</h1>
          <div className="flex items-center gap-2 mt-2">
            <BeltBadge cinturon={belt} />
            <span className="badge badge-gray capitalize">{getMartialArtLabel(profile?.arteMarcial)}</span>
            <span className="badge badge-gray capitalize">{profile?.categoria}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Award}
          label="Cinturón actual"
          value={belt?.replace(/-/g, ' ')}
          sub={nextBelt ? `Siguiente: ${nextBelt.replace(/-/g,' ')}` : 'Nivel máximo'}
          accent
        />
        <StatCard
          icon={CreditCard}
          label="Pagos pendientes"
          value={pendingCount}
          sub={pendingCount > 0 ? `${fmtCurrency(totalPendiente)} total` : 'Al día'}
          alert={pendingCount > 0}
        />
        <StatCard
          icon={Calendar}
          label="Eventos próximos"
          value={events.length}
          sub="Próximamente"
        />
        <StatCard
          icon={Clock}
          label="Próximo examen"
          value={profile?.fechaProximoExamen ? fmtDate(profile.fechaProximoExamen, 'dd MMM') : '—'}
          sub={profile?.fechaProximoExamen ? fmtDate(profile.fechaProximoExamen, 'yyyy') : 'Sin programar'}
        />
      </div>

      {/* Belt progression */}
      <div className="card p-5">
        <h3 className="font-display text-xl text-dojo-white mb-5 tracking-wide">Progresión de Grado</h3>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {BELT_ORDER.map((b, i) => {
            const passed  = i < beltIdx
            const current = i === beltIdx
            const COLORS = {
              'blanco':           'bg-white text-black border border-gray-300',
              'blanco-amarillo':  'bg-gradient-to-r from-white to-yellow-400 text-black',
              'amarillo':         'bg-yellow-400 text-black',
              'amarillo-naranja': 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black',
              'naranja':          'bg-orange-500 text-white',
              'naranja-verde':    'bg-gradient-to-r from-orange-500 to-green-600 text-white',
              'verde':            'bg-green-600 text-white',
              'verde-azul':       'bg-gradient-to-r from-green-600 to-blue-600 text-white',
              'azul':             'bg-blue-600 text-white',
              'azul-rojo':        'bg-gradient-to-r from-blue-600 to-red-600 text-white',
              'rojo':             'bg-red-600 text-white',
              'rojo-negro':       'bg-gradient-to-r from-red-600 to-black text-yellow-400',
            }
            const colorClass = COLORS[b] ?? 'bg-black text-yellow-400 border border-yellow-500/40'
            return (
              <div key={b} className="flex flex-col items-center gap-1.5 shrink-0">
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono
                  ${colorClass}
                  ${current ? 'ring-2 ring-dojo-gold ring-offset-2 ring-offset-dojo-card' : ''}
                  ${passed ? 'opacity-80' : current ? '' : 'opacity-20'}
                `}>
                  {passed ? '✓' : current ? '●' : ''}
                </div>
                {current && (
                  <span className="text-dojo-gold text-xs font-mono whitespace-nowrap">tú</span>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Mensualidades */}
        <div className="card p-5">
          <h3 className="font-display text-xl text-dojo-white mb-5 tracking-wide">Mensualidades</h3>
          <div className="space-y-3">
            {payments.length === 0 && (
              <p className="text-dojo-text/30 text-sm text-center py-4">Sin mensualidades registradas</p>
            )}
            {payments.slice(0, 6).map((p, i) => (
              <div key={p._id ?? i} className="flex items-center justify-between py-2 border-b border-dojo-border/30 last:border-0">
                <div>
                  <p className="text-dojo-light text-sm font-500">{fmtMonth(p.month)}</p>
                  <p className="text-dojo-text/40 text-xs font-mono">{fmtCurrency(p.amount)}</p>
                </div>
                <StatusBadge paid={p.paid} dueDate={p.dueDate} />
              </div>
            ))}
          </div>
        </div>

        {/* Cargos extra */}
        <div className="card p-5">
          <h3 className="font-display text-xl text-dojo-white mb-5 tracking-wide flex items-center gap-2">
            <ShoppingBag size={18} className="text-dojo-gold" />
            Otros cargos
          </h3>
          <div className="space-y-3">
            {charges.length === 0 && (
              <p className="text-dojo-text/30 text-sm text-center py-4">Sin cargos adicionales</p>
            )}
            {charges.slice(0, 6).map((c, i) => (
              <div key={c._id ?? i} className="flex items-center justify-between py-2 border-b border-dojo-border/30 last:border-0">
                <div>
                  <p className="text-dojo-light text-sm font-500">{c.description}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-dojo-text/40 text-xs font-mono">{fmtCurrency(c.amount)}</span>
                    <span className="badge badge-gray text-xs capitalize">
                      {CHARGE_LABELS[c.category] ?? c.category}
                    </span>
                  </div>
                </div>
                <StatusBadge paid={c.paid} dueDate={c.dueDate} />
              </div>
            ))}
          </div>
        </div>

        {/* Eventos */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-display text-xl text-dojo-white mb-5 tracking-wide">Próximos Eventos</h3>
          <div className="space-y-3">
            {events.length === 0 && (
              <p className="text-dojo-text/30 text-sm text-center py-4">Sin eventos próximos</p>
            )}
            {events.slice(0, 5).map((ev, i) => (
              <div key={ev._id ?? i} className="flex items-center gap-3 py-2 border-b border-dojo-border/30 last:border-0">
                <div className="w-10 h-10 rounded-lg bg-dojo-muted/20 flex flex-col items-center justify-center shrink-0">
                  <span className="font-display text-lg text-dojo-white leading-none">
                    {new Date(ev.date ?? ev.fecha).getDate()}
                  </span>
                  <span className="text-dojo-text/40 text-xs font-mono uppercase">
                    {fmtDate(ev.date ?? ev.fecha, 'MMM')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-dojo-light text-sm font-500 truncate">{ev.title ?? ev.titulo}</p>
                  <p className="text-dojo-text/40 text-xs font-mono capitalize">{ev.type ?? ev.tipo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}