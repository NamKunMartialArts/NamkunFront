import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,           setUser]           = useState(null)
  const [token,          setToken]          = useState(() => localStorage.getItem('dojo_token'))
  const [activeProfile,  setActiveProfile]  = useState(() => localStorage.getItem('dojo_active_profile') || null)
  const [profiles,       setProfiles]       = useState(() => {
    try { return JSON.parse(localStorage.getItem('dojo_profiles') || '[]') } catch { return [] }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedToken = localStorage.getItem('dojo_token')
    const storedUser  = localStorage.getItem('dojo_user')
    if (storedToken && storedUser) {
      try {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
      } catch {
        localStorage.removeItem('dojo_token')
        localStorage.removeItem('dojo_user')
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password)
    const newToken = data.token
    const newUser  = {
      _id:          data._id,
      email:        data.email,
      role:         data.role,
      activeProfile: data.activeProfile,
      profileCount: data.profiles?.length ?? 0,
    }

    localStorage.setItem('dojo_token',   newToken)
    localStorage.setItem('dojo_user',    JSON.stringify(newUser))
    localStorage.setItem('dojo_profiles', JSON.stringify(data.profiles ?? []))
    localStorage.setItem('dojo_active_profile', data.activeProfile ?? '')

    setToken(newToken)
    setUser(newUser)
    setProfiles(data.profiles ?? [])
    setActiveProfile(data.activeProfile ?? null)

    return newUser
  }, [])

  const switchProfile = useCallback(async (profileId) => {
    const data = await authService.switchProfile(profileId)
    const updatedUser = { ...user, activeProfile: profileId }
    localStorage.setItem('dojo_user',            JSON.stringify(updatedUser))
    localStorage.setItem('dojo_active_profile',  profileId)
    setUser(updatedUser)
    setActiveProfile(profileId)
    return data
  }, [user])

  const logout = useCallback(() => {
    localStorage.removeItem('dojo_token')
    localStorage.removeItem('dojo_user')
    localStorage.removeItem('dojo_profiles')
    localStorage.removeItem('dojo_active_profile')
    setToken(null)
    setUser(null)
    setProfiles([])
    setActiveProfile(null)
  }, [])

  const isAdmin   = user?.role === 'admin'
  const isStudent = user?.role === 'student'

  return (
    <AuthContext.Provider value={{
      user, token, loading, profiles, activeProfile,
      login, logout, switchProfile, isAdmin, isStudent
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}