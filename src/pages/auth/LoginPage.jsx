import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, ChevronRight, User, Globe } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { InlineAlert, Spinner, BeltBadge, Avatar } from '../../components/ui/index'
import { getMartialArtLabel } from '../../utils/helpers'
import toast from 'react-hot-toast'
import logoImage from '../../assets/logogrande.png'

export default function LoginPage() {
  const { login, switchProfile } = useAuth()
  const navigate   = useNavigate()
  const [form, setForm]         = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [profiles,      setProfiles]      = useState([])
  const [loggedUser,    setLoggedUser]    = useState(null)
  const [showSelector,  setShowSelector]  = useState(false)
  const [switching,     setSwitching]     = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const user = await login(form.email, form.password)

      if (user.role === 'student' && user.profileCount > 1) {
        const stored = JSON.parse(localStorage.getItem('dojo_profiles') || '[]')
        setProfiles(stored)
        setLoggedUser(user)
        setShowSelector(true)
        setLoading(false)
        return
      }

      toast.success('Bienvenido de vuelta')
      navigate(user.role === 'admin' ? '/admin' : '/student')
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Credenciales incorrectas'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  async function handleSelectProfile(profileId) {
    setSwitching(true)
    try {
      await switchProfile(profileId)
      toast.success('Bienvenido de vuelta')
      navigate('/student')
    } catch {
      toast.error('Error al seleccionar perfil')
    } finally {
      setSwitching(false)
    }
  }

  // ─── SELECTOR DE PERFIL ───────────────────────────────────────────────────
  if (showSelector) {
    return (
      <div className="min-h-screen bg-dojo-black flex items-center justify-center px-6">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-lg flex items-center justify-center">
              <img src={logoImage} alt="Logo" className="w-12 h-12 object-contain" />
            </div>
            <span className="font-display text-2xl text-dojo-white tracking-widest">NamKunAPP</span>
          </div>

          <h2 className="font-display text-3xl text-dojo-white tracking-wide mb-2">¿Quién entrena hoy?</h2>
          <p className="text-dojo-text/50 text-sm mb-8">Selecciona el perfil con el que quieres entrar</p>

          <div className="space-y-3">
            {profiles.map(profile => (
              <button
                key={profile._id}
                onClick={() => handleSelectProfile(profile._id)}
                disabled={switching}
                className="w-full flex items-center gap-4 p-4 bg-dojo-card border border-dojo-border rounded-xl hover:border-dojo-red/50 transition-all text-left"
              >
                <Avatar src={profile.foto} name={profile.fullName} size="lg" />
                <div className="flex-1 min-w-0">
                  <p className="text-dojo-white font-500 text-sm">{profile.fullName}</p>
                  <p className="text-dojo-text/40 text-xs font-mono mt-0.5">
                    {getMartialArtLabel(profile.arteMarcial)}
                  </p>
                  <div className="mt-1.5">
                    <BeltBadge cinturon={profile.cinturonActual} />
                  </div>
                </div>
                {switching ? <Spinner size="sm" /> : <ChevronRight size={16} className="text-dojo-text/30 shrink-0" />}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowSelector(false)}
            className="mt-6 w-full text-center text-dojo-text/40 text-xs hover:text-dojo-text transition-colors"
          >
            ← Volver al login
          </button>
        </div>
      </div>
    )
  }

  // ─── LOGIN FORM ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-dojo-black flex">
      {/* Left — decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-dojo-red-dark via-dojo-dark to-dojo-black" />
        <div className="absolute inset-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 60px,rgba(255,255,255,0.015) 60px,rgba(255,255,255,0.015) 61px), repeating-linear-gradient(90deg,transparent,transparent 60px,rgba(255,255,255,0.015) 60px,rgba(255,255,255,0.015) 61px)'
          }}
        />
        <div className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-dojo-red/10 blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 rounded-full bg-dojo-gold/5 blur-3xl" />
        
        {/* Logo sin contenedor rojo */}
        <div className="relative z-10 flex flex-col justify-center px-16">
          <div className="flex justify-center mb-12">
            <img src={logoImage} alt="Logo" className="w-64 h-64 object-contain" />
          </div>
          <h1 className="font-display text-7xl text-dojo-white leading-none tracking-wider mb-4 text-center">
            NamKun<br /><span className="text-dojo-red">APP</span>
          </h1>
          <p className="text-dojo-text/60 text-lg font-body text-center max-w-xs mx-auto leading-relaxed">
            Sistema de gestión integral para tu escuela de artes marciales
          </p>
          <div className="mt-12 flex justify-center space-x-6">
            {['Taekwondo', 'Hapkido', 'Muay Thai'].map(art => (
              <div key={art} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-dojo-red rounded-full" />
                <span className="text-dojo-text/50 text-sm font-mono">{art}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — login form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="rounded-lg flex items-center justify-center">
              <img src={logoImage} alt="Logo" className="w-12 h-12 object-contain" />
            </div>
            <span className="font-display text-2xl text-dojo-white tracking-widest">NAMKUNAPP</span>
          </div>

          <div className="mb-8">
            <h2 className="font-display text-4xl text-dojo-white tracking-wide mb-2">Iniciar sesión</h2>
            <p className="text-dojo-text/50 text-sm">Accede a tu panel de gestión</p>
          </div>

          {error && <div className="mb-6"><InlineAlert type="error" message={error} /></div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dojo-text/30" />
                <input type="email" className="input pl-10" placeholder="tu@email.com"
                  value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  required autoComplete="email" />
              </div>
            </div>

            <div>
              <label className="label">Contraseña</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dojo-text/30" />
                <input type={showPass ? 'text' : 'password'} className="input pl-10 pr-10"
                  placeholder="••••••••" value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required autoComplete="current-password" />
                <button type="button"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dojo-text/30 hover:text-dojo-text transition-colors"
                  onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Verificando...' : 'Entrar al sistema'}
            </button>

            <a
              href="https://namkun2018.wixsite.com/escuelanamkunrivas"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost w-full flex items-center justify-center gap-2 py-2.5"
            >
              <Globe size={15} />
              Visita nuestra web
            </a>
          </form>

          <p className="mt-6 text-center text-dojo-text/40 text-xs">
            ¿Primera vez?{' '}
            <Link to="/register" className="text-dojo-red hover:text-dojo-red-bright transition-colors">
              Crear cuenta
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}