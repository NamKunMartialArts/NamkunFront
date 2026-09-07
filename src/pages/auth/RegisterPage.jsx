import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, Eye, EyeOff, CheckCircle, X } from 'lucide-react'
import { authService } from '../../services/authService'
import { InlineAlert, Spinner } from '../../components/ui/index'
import { MARTIAL_ARTS } from '../../utils/helpers'
import toast from 'react-hot-toast'
import logo from '../../assets/logo.png'

// ─── MODAL NORMATIVA ─────────────────────────────────────────────────────────
function NormativaModal({ open, onClose, onAccept }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-dojo-card border border-dojo-border rounded-2xl shadow-card-hover flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-dojo-border shrink-0">
          <h3 className="font-display text-xl text-dojo-white tracking-wide">Normas y Condiciones Generales</h3>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg"><X size={16} /></button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4 text-sm text-dojo-text/80 leading-relaxed">
          <p><span className="text-dojo-white font-500">1º</span> En el momento de la inscripción se abonará la matrícula de inscripción y la mensualidad correspondiente.</p>
          <p>Los pagos de las mensualidades se efectuarán del 1 al 10 de cada mes.</p>
          <p>Los descuentos por familia NO se aplicarán a los pagos de matrícula o cuota de medio mes, solo se aplica a la cuota íntegra de las mensualidades de al menos 2 personas siempre que pertenezcan al mismo núcleo familiar.</p>
          <p>Los pagos de medio mes SOLO serán del 1 al 15 o del 16 al 30, si se acude fuera de esas fechas se considerará como un mes completo.</p>
          <p>Los meses que no se asista a la escuela, se deberá abonar una cuota de mantenimiento que se corresponderá con el 25% de la mensualidad que se abona habitualmente. De lo contrario se procederá a dar de baja al alumno y éste deberá abonar la matrícula de inscripción en el caso de querer retomar la actividad.</p>
          <p><span className="text-dojo-white font-500">2º</span> Si un mes no se va a entrenar, se avisará con al menos DOS SEMANAS de antelación. De otro modo SE TENDRÁ QUE ABONAR la mensualidad completa.</p>
          <p><span className="text-dojo-white font-500">3º</span> Todas las personas de cualquier actividad de las que desarrollamos tienen la OBLIGACIÓN de suscribir un seguro deportivo de accidentes, que podrán hacerlo a través de esta escuela mediante el pago anual de la Licencia Deportiva Federativa o Asociación del Arte que practique (teniendo en cuenta que todas tienen la caducidad el 31 de Diciembre de cada año). Con la firma de este documento se da por enterado y así lo acepta.</p>
          <p><span className="text-dojo-white font-500">4º</span> La Escuela no se responsabiliza de ninguna lesión o daño producido por el mal uso de las instalaciones o negligencia del alumno o por la omisión u ocultación de alguna lesión, alergia, anomalía, etc.… que no se ha notificado con anterioridad y por escrito al profesor.</p>
          <p><span className="text-dojo-white font-500">5º</span> Todos los objetos de valor se depositarán en recepción, pues la Escuela no se hace responsable de lo que no se deposite en la misma.</p>
          <p><span className="text-dojo-white font-500">6º</span> Todas las normas y precios están expuestos siempre en el tablón de anuncios para su consulta.</p>
          <p><span className="text-dojo-white font-500">7º</span> El comienzo de la actividad implica el pago de la mensualidad aunque no se asista más.</p>
          <p><span className="text-dojo-white font-500">8º</span> Se podrá abonar media mensualidad, con un recargo de 3€, bien entendido que del 1 al 15 es medio mes y del 16 al 30 el otro, no pudiendo elegir que semanas se asiste. Viniendo un día de la primera quincena y otro de la segunda se abonará el mes completo.</p>
          <p><span className="text-dojo-white font-500">9º</span> Con la falta de asistencia o impago de una mensualidad se pierde cualquier derecho en la Escuela. Cuando se falte dos meses consecutivos sin abonar la cuota de mantenimiento de plaza, ni avisar, se considerará que no se desea continuar en la escuela y se procederá a dar de baja de la misma al alumno correspondiente. En el caso de retomar la actividad el alumno deberá abonar la matrícula de inscripción.</p>
          <p><span className="text-dojo-white font-500">10º</span> La Escuela Nam Kun velará por el correcto aprendizaje y desarrollo del alumnado, además de vigilar que tanto las normas y valores como el respeto y disciplina en las clases se cumplan, de no ser así se invitará a la persona a marcharse de la misma. Devolviendo la parte de la mensualidad no consumida si se hubiese abonado con anterioridad.</p>
          <p>Durante las clases los acompañantes de los alumnos NO PODRÁN interactuar con los mismos mientras estos se encuentran dentro del tatami.</p>
          <p>La vestimenta en los entrenamientos será la oficial de la escuela.</p>
          <p><span className="text-dojo-white font-500">11º</span> Los exámenes de promoción de grado NO son obligatorios, para poder optar al mismo se ha de abonar antes o el mismo día del examen.</p>
          <p><span className="text-dojo-white font-500">12º</span> En las competiciones y/o salidas a las cuales acuda la escuela, los menores deberán ir acompañados al menos de uno de sus tutores.</p>
          <p><span className="text-dojo-white font-500">13º</span> Se tomarán las medidas de seguridad conforme a lo referido en la legislación en materia de datos personales, de conformidad con el artículo 13 del Reglamento (UE) 2016/679, de 27 de abril de 2016.</p>
        </div>
        <div className="px-6 py-4 border-t border-dojo-border shrink-0 flex gap-3 justify-end">
          <button onClick={onClose} className="btn-secondary">Cerrar</button>
          <button onClick={() => { onAccept(); onClose() }} className="btn-primary flex items-center gap-2">
            <CheckCircle size={15} /> Acepto las condiciones
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── MODAL CESIÓN IMÁGENES ────────────────────────────────────────────────────
function CesionModal({ open, onClose, onAutoriza, onNoAutoriza }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl bg-dojo-card border border-dojo-border rounded-2xl shadow-card-hover flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-dojo-border shrink-0">
          <h3 className="font-display text-xl text-dojo-white tracking-wide">Autorización de Cesión de Imágenes</h3>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg"><X size={16} /></button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4 text-sm text-dojo-text/80 leading-relaxed">
          <p><span className="text-dojo-white font-500">1. OBJETO</span><br />La presente normativa regula la autorización o denegación del uso de la imagen, voz o apariencia física captada durante la participación en actividades organizadas por la Escuela Nam Kun.</p>
          <p><span className="text-dojo-white font-500">2. MATERIAL AUDIOVISUAL</span><br />Se consideran material audiovisual: fotografías, vídeos, grabaciones de audio, directos o streaming, capturas de pantalla y grabaciones con drones. Dicho material podrá obtenerse durante entrenamientos, seminarios, competiciones, eventos promocionales, exhibiciones, ceremonias de graduación y convivencias.</p>
          <p><span className="text-dojo-white font-500">3. FINALIDAD</span><br />Las imágenes podrán utilizarse para: publicidad en redes sociales oficiales, promoción en página web, material impreso, vídeos promocionales, presentaciones y prensa. Queda prohibido su uso para fines lucrativos ajenos a Nam Kun o contenido que atente contra el honor, intimidad o dignidad de la persona.</p>
          <p><span className="text-dojo-white font-500">4. CARÁCTER GRATUITO</span><br />La cesión es totalmente gratuita, sin derecho a contraprestación económica ahora ni en el futuro.</p>
          <p><span className="text-dojo-white font-500">5. ÁMBITO Y DURACIÓN</span><br />Ámbito mundial. Duración indefinida, salvo revocación expresa.</p>
          <p><span className="text-dojo-white font-500">6. REVOCACIÓN</span><br />Puede revocarse en cualquier momento mediante escrito al email oficial de Nam Kun. Las imágenes ya publicadas podrán seguir circulando al no ser posible su retirada total; Nam Kun hará lo posible por eliminarlas de sus propios canales.</p>
          <p><span className="text-dojo-white font-500">7. PROTECCIÓN DE DATOS (RGPD)</span><br />Las imágenes serán tratadas como datos personales protegidos. No se cederán a terceros sin consentimiento expreso. Se almacenarán en servidores seguros. El alumno puede ejercer sus derechos de acceso, rectificación, supresión y portabilidad escribiendo al email oficial.</p>
          <p><span className="text-dojo-white font-500">8. MENORES DE EDAD</span><br />Si el alumno es menor de 18 años, esta autorización deberá ser aceptada por su padre, madre o tutor legal. No se captará al menor en situaciones que puedan comprometer su intimidad o seguridad.</p>
          <p><span className="text-dojo-white font-500">9. OPCIÓN DE DENEGAR</span><br />El alumno tiene derecho a no autorizar la cesión de su imagen. En ese caso la escuela no podrá utilizar su imagen en ningún soporte y el alumno podrá seguir entrenando con normalidad, sin penalización alguna.</p>
        </div>
        <div className="px-6 py-4 border-t border-dojo-border shrink-0 flex gap-3 justify-end">
          <button onClick={() => { onNoAutoriza(); onClose() }}
            className="btn-secondary text-dojo-red/70 hover:text-dojo-red">
            No autorizo
          </button>
          <button onClick={() => { onAutoriza(); onClose() }}
            className="btn-primary flex items-center gap-2">
            <CheckCircle size={15} /> Sí autorizo
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── REGISTER PAGE ────────────────────────────────────────────────────────────
export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', dni: '',
    telefono: '', fechaNacimiento: '', arteMarcial: 'taekwondo',
    direccion: '', contactoEmergencia: '',
  })
  const [showPass,        setShowPass]        = useState(false)
  const [loading,         setLoading]         = useState(false)
  const [error,           setError]           = useState('')
  const [submitted,       setSubmitted]       = useState(false)
  const [normativaOpen,   setNormativaOpen]   = useState(false)
  const [normativaLeida,  setNormativaLeida]  = useState(false)
  const [aceptada,        setAceptada]        = useState(false)
  const [cesionOpen,      setCesionOpen]      = useState(false)
  const [cesionLeida,     setCesionLeida]     = useState(false)
  const [cesionImagenes,  setCesionImagenes]  = useState(null) // null | true | false

  async function handleSubmit(e) {
    e.preventDefault()
    if (!aceptada) {
      setError('Debes leer y aceptar las normas y condiciones antes de registrarte.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await authService.register({ ...form, cesionImagenes })
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.message ?? err.message ?? 'Error al crear la cuenta')
    } finally {
      setLoading(false)
    }
  }

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  if (submitted) {
    return (
      <div className="min-h-screen bg-dojo-black flex items-center justify-center px-6">
        <div className="w-full max-w-md text-center">
          <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={32} className="text-green-400" />
          </div>
          <h2 className="font-display text-3xl text-dojo-white tracking-wide mb-3">Solicitud enviada</h2>
          <p className="text-dojo-text/60 text-sm leading-relaxed mb-8">
            Tu solicitud de registro ha sido enviada correctamente.<br />
            El administrador revisará tus datos y te dará acceso en breve.
          </p>
          <Link to="/login" className="btn-primary inline-flex items-center justify-center gap-2 px-6 py-2.5">
            Volver al login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dojo-black flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-lg">

       <div className="flex items-center gap-3 mb-8">
          <img src={logo} alt="Logo" className="w-8 h-8 object-contain" />
          <span className="font-display text-2xl text-dojo-white tracking-widest">NamKunApp</span>
      </div>

        <div className="mb-8">
          <h2 className="font-display text-4xl text-dojo-white tracking-wide mb-2">Crear cuenta</h2>
          <p className="text-dojo-text/50 text-sm">Completa tus datos para solicitar el acceso al gimnasio</p>
        </div>

        {error && <div className="mb-6"><InlineAlert type="error" message={error} /></div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nombre completo *</label>
            <input type="text" className="input" placeholder="Juan García López"
              value={form.fullName} onChange={set('fullName')} required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Email *</label>
              <input type="email" className="input" placeholder="tu@email.com"
                value={form.email} onChange={set('email')} required />
            </div>
            <div>
              <label className="label">Contraseña *</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input pr-10"
                  placeholder="Mínimo 6 caracteres"
                  value={form.password} onChange={set('password')} required minLength={6} />
                <button type="button"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dojo-text/30 hover:text-dojo-text"
                  onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Fecha de nacimiento *</label>
              <input type="date" className="input"
                value={form.fechaNacimiento} onChange={set('fechaNacimiento')} required />
            </div>
            <div>
              <label className="label">DNI / NIE</label>
              <input type="text" className="input" placeholder="12345678A"
                value={form.dni} onChange={set('dni')}
                maxLength={15} style={{ textTransform: 'uppercase' }} />
            </div>
          </div>

          <div>
            <label className="label">Teléfono *</label>
            <input type="tel" className="input" placeholder="600 000 000"
              value={form.telefono} onChange={set('telefono')} required />
          </div>

          <div>
            <label className="label">Disciplina marcial *</label>
            <select className="input" value={form.arteMarcial} onChange={set('arteMarcial')}>
              {MARTIAL_ARTS.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>

          <div>
            <label className="label">Dirección *</label>
            <input type="text" className="input" placeholder="Calle, número, ciudad"
              value={form.direccion} onChange={set('direccion')} required />
          </div>

          <div>
            <label className="label">Contacto de emergencia *</label>
            <input type="text" className="input" placeholder="Nombre y teléfono"
              value={form.contactoEmergencia} onChange={set('contactoEmergencia')} required />
          </div>

          {/* ─── NORMATIVA (obligatoria) ─── */}
          <div className="bg-dojo-dark/40 border border-dojo-border rounded-xl p-4 space-y-3">
            <p className="text-xs font-mono text-dojo-text/40 uppercase tracking-wider">Obligatorio</p>
            <div className="flex items-start gap-3">
              <input type="checkbox" id="normativa" checked={aceptada}
                disabled={!normativaLeida}
                onChange={(e) => setAceptada(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-dojo-red shrink-0" />
              <label htmlFor="normativa" className={`text-sm leading-relaxed ${normativaLeida ? 'text-dojo-text cursor-pointer' : 'text-dojo-text/40'}`}>
                He leído y acepto las{' '}
                <button type="button" onClick={() => setNormativaOpen(true)}
                  className="text-dojo-red hover:text-dojo-red-bright underline underline-offset-2 transition-colors">
                  normas y condiciones generales
                </button>
                {' '}de la escuela
              </label>
            </div>
            {!normativaLeida && (
              <p className="text-xs text-dojo-text/40 pl-7">Debes leer las condiciones antes de poder aceptarlas.</p>
            )}
          </div>

          {/* ─── CESIÓN DE IMÁGENES (opcional) ─── */}
          <div className="bg-dojo-dark/40 border border-dojo-border rounded-xl p-4 space-y-3">
            <p className="text-xs font-mono text-dojo-text/40 uppercase tracking-wider">Opcional</p>
            <p className="text-sm text-dojo-text/70 leading-relaxed">
              ¿Autorizas a la Escuela Nam Kun a usar tu imagen (fotografías, vídeos) con fines promocionales?{' '}
              <button type="button" onClick={() => setCesionOpen(true)}
                className="text-dojo-red hover:text-dojo-red-bright underline underline-offset-2 transition-colors">
                Leer política de cesión de imágenes
              </button>
            </p>
            {cesionLeida && (
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="cesion" checked={cesionImagenes === true}
                    onChange={() => setCesionImagenes(true)}
                    className="accent-dojo-red" />
                  <span className="text-sm text-dojo-text">Sí autorizo</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="radio" name="cesion" checked={cesionImagenes === false}
                    onChange={() => setCesionImagenes(false)}
                    className="accent-dojo-red" />
                  <span className="text-sm text-dojo-text">No autorizo</span>
                </label>
              </div>
            )}
            {!cesionLeida && (
              <p className="text-xs text-dojo-text/40">Lee la política para poder indicar tu preferencia.</p>
            )}
            {cesionLeida && cesionImagenes === null && (
              <p className="text-xs text-dojo-text/40">Si no indicas tu preferencia, quedará como no respondido.</p>
            )}
          </div>

          <button type="submit" disabled={loading || !aceptada}
            className={`w-full flex items-center justify-center gap-2 py-3 mt-2 rounded-lg font-500 transition-all
              ${aceptada ? 'btn-primary' : 'bg-dojo-dark border border-dojo-border text-dojo-text/30 cursor-not-allowed'}`}>
            {loading ? <Spinner size="sm" /> : null}
            {loading ? 'Enviando solicitud...' : 'Solicitar acceso'}
          </button>
        </form>

        <p className="mt-6 text-center text-dojo-text/40 text-xs">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="text-dojo-red hover:text-dojo-red-bright transition-colors">
            Iniciar sesión
          </Link>
        </p>
      </div>

      <NormativaModal
        open={normativaOpen}
        onClose={() => setNormativaOpen(false)}
        onAccept={() => { setNormativaLeida(true); setAceptada(true) }}
      />
      <CesionModal
        open={cesionOpen}
        onClose={() => setCesionOpen(false)}
        onAutoriza={() => { setCesionLeida(true); setCesionImagenes(true) }}
        onNoAutoriza={() => { setCesionLeida(true); setCesionImagenes(false) }}
      />
    </div>
  )
}