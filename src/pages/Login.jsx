import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

// Petites icônes SVG inline
const LockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </svg>
)
const MailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
)
const EyeIcon = ({ open }) => open ? (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/>
    <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
)

export default function Login() {
  const { login }   = useAuth()
  const navigate    = useNavigate()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [focused,  setFocused]  = useState(null)
  const [mounted,  setMounted]  = useState(false)

  useEffect(() => { setTimeout(() => setMounted(true), 50) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) return toast.error('Remplissez tous les champs')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Identifiants incorrects')
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: '#0F0D0A',
      overflow: 'hidden',
      position: 'relative',
    }}>

      {/* Décoration fond — cercles lumineux */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', top: '-120px', left: '-120px',
          width: '480px', height: '480px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,98,45,0.18) 0%, transparent 70%)',
        }}/>
        <div style={{
          position: 'absolute', bottom: '-80px', right: '-80px',
          width: '360px', height: '360px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,98,45,0.12) 0%, transparent 70%)',
        }}/>
        {/* Grille de points */}
        <svg width="100%" height="100%" style={{ opacity: 0.07 }}>
          <defs>
            <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.2" fill="#C4622D"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)"/>
        </svg>
      </div>

      {/* Contenu principal — centré */}
      <div style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 20px',
        position: 'relative',
        zIndex: 1,
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(24px)',
          transition: 'opacity 0.5s ease, transform 0.5s ease',
        }}>

          {/* Logo / marque */}
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              width: 64, height: 64, borderRadius: 18,
              background: 'linear-gradient(135deg, #C4622D 0%, #9E4D22 100%)',
              marginBottom: 20,
              boxShadow: '0 8px 32px rgba(196,98,45,0.35)',
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
                <polyline points="9 22 9 12 15 12 15 22"/>
              </svg>
            </div>
            <h1 style={{ color: '#F5F2ED', fontSize: 26, fontWeight: 700, letterSpacing: '-0.3px', margin: 0 }}>
              Ma Boutique
            </h1>
            <p style={{ color: 'rgba(245,242,237,0.4)', fontSize: 14, marginTop: 6 }}>
              Tableau de bord de gestion
            </p>
          </div>

          {/* Carte de connexion */}
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 20,
            padding: '20px 30px',
            backdropFilter: 'blur(12px)',
          }}>
            <h2 style={{ color: '#F5F2ED', fontSize: 20, fontWeight: 600, marginBottom: 6 }}>
              Connexion
            </h2>
            <p style={{ color: 'rgba(245,242,237,0.4)', fontSize: 13, marginBottom: 28 }}>
              Entrez vos identifiants pour accéder au dashboard
            </p>

            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 8, fontWeight: 500, color: 'rgba(245,242,237,0.5)', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Email
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focused === 'email' ? '#C4622D' : 'rgba(245,242,237,0.25)', transition: 'color 0.2s' }}>
                    <MailIcon />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    placeholder="votre@email.cm"
                    style={{
                      width: '100%',
                      padding: '13px 14px 13px 46px',
                      background: 'rgba(255,255,255,0.06)',
                      border: `1px solid ${focused === 'email' ? 'rgba(196,98,45,0.6)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: 12,
                      color: '#F5F2ED',
                      fontSize: 14,
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box',
                      fontFamily: 'var(--font)',
                    }}
                  />
                </div>
              </div>

              {/* Mot de passe */}
              <div style={{ marginBottom: 28 }}>
                <label style={{ display: 'block', fontSize: 8, fontWeight: 500, color: 'rgba(245,242,237,0.5)', marginBottom: 8, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Mot de passe
                </label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: focused === 'pwd' ? '#C4622D' : 'rgba(245,242,237,0.25)', transition: 'color 0.2s' }}>
                    <LockIcon />
                  </div>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    onFocus={() => setFocused('pwd')}
                    onBlur={() => setFocused(null)}
                    placeholder="••••••••"
                    style={{
                      width: '100%',
                      padding: '13px 46px 13px 46px',
                      background: 'rgba(255,255,255,0.06)',
                      border: `1px solid ${focused === 'pwd' ? 'rgba(196,98,45,0.6)' : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: 12,
                      color: '#F5F2ED',
                      fontSize: 14,
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      boxSizing: 'border-box',
                      fontFamily: 'var(--font)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd(v => !v)}
                    style={{
                      position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'rgba(245,242,237,0.3)', padding: 4,
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.color = '#C4622D'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(245,242,237,0.3)'}
                  >
                    <EyeIcon open={showPwd} />
                  </button>
                </div>
              </div>

              {/* Bouton */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading ? 'rgba(196,98,45,0.6)' : 'linear-gradient(135deg, #C4622D 0%, #9E4D22 100%)',
                  border: 'none',
                  borderRadius: 12,
                  color: '#fff',
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'opacity 0.2s, transform 0.1s',
                  fontFamily: 'var(--font)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(196,98,45,0.4)',
                }}
                onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.9' }}
                onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
                onMouseDown={e => { if (!loading) e.currentTarget.style.transform = 'scale(0.99)' }}
                onMouseUp={e => { e.currentTarget.style.transform = 'scale(1)' }}
              >
                {loading ? (
                  <>
                    <span style={{ width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', animation: 'spin 0.7s linear infinite', display: 'inline-block' }}/>
                    Connexion en cours…
                  </>
                ) : 'Accéder au dashboard'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
