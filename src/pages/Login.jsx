import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const DJANGO_URL          = import.meta.env.VITE_API_URL || 'http://localhost:8000'
const MICROSOFT_CLIENT_ID = import.meta.env.VITE_MICROSOFT_CLIENT_ID || ''
const GITHUB_CLIENT_ID    = import.meta.env.VITE_GITHUB_CLIENT_ID    || ''
const ORIGIN   = typeof window !== 'undefined' ? window.location.origin : ''
const REDIRECT = `${ORIGIN}/auth/callback`

const oauthUrls = {
  // Google: let allauth handle the full OAuth dance (redirect_uri = Django callback)
  google: `${DJANGO_URL}/accounts/google/login/`,
  microsoft: MICROSOFT_CLIENT_ID
    ? `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${MICROSOFT_CLIENT_ID}&response_type=code&redirect_uri=${encodeURIComponent(REDIRECT)}&scope=openid%20email%20profile`
    : null,
  github: GITHUB_CLIENT_ID
    ? `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(REDIRECT)}&scope=user:email`
    : null,
}

const PROVIDERS = [
  {
    id: 'google', label: 'Google',
    icon: <svg width="17" height="17" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>,
  },
  {
    id: 'microsoft', label: 'Microsoft',
    icon: <svg width="17" height="17" viewBox="0 0 21 21"><rect x="1" y="1" width="9" height="9" fill="#F25022"/><rect x="11" y="1" width="9" height="9" fill="#7FBA00"/><rect x="1" y="11" width="9" height="9" fill="#00A4EF"/><rect x="11" y="11" width="9" height="9" fill="#FFB900"/></svg>,
  },
  {
    id: 'github', label: 'GitHub',
    icon: <svg width="17" height="17" viewBox="0 0 24 24" fill="var(--text-primary)"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.49.5.09.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0112 6.8c.85 0 1.71.11 2.51.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85 0 1.33-.01 2.41-.01 2.74 0 .27.18.58.69.48A10.01 10.01 0 0022 12c0-5.52-4.48-10-10-10z"/></svg>,
  },
]

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()
  const location  = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword]     = useState('')
  const [showPass, setShowPass]     = useState(false)
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [focused, setFocused]       = useState(null)

  useEffect(() => {
    const p = new URLSearchParams(location.search)
    if (p.get('error') === 'google_failed') {
      const detail = p.get('detail')
      setError(detail ? `OAuth échoué: ${detail}` : 'Connexion OAuth échouée. Réessayez.')
    }
  }, [location])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const me = await login(identifier.trim(), password)
      navigate(me?.role === 'admin' ? '/admin' : '/employe', { replace: true })
    } catch (err) {
      setError(
        err.response?.status === 401 ? 'Identifiant ou mot de passe incorrect.' :
        err.response?.status === 403 ? 'Compte verrouillé. Réessayez dans 1 heure.' :
        'Erreur de connexion. Vérifiez votre réseau.'
      )
    } finally { setLoading(false) }
  }

  const available = PROVIDERS.filter(p => oauthUrls[p.id] != null)

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--bg)', fontFamily: 'var(--font)',
    }}>
      {/* ── Left panel — hero ── */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{
          flex: 1, display: 'none',
          background: 'var(--text-primary)',
          flexDirection: 'column', justifyContent: 'space-between',
          padding: '56px 64px',
          position: 'relative', overflow: 'hidden',
        }}
        className="login-left"
      >
        <style>{`
          @media (min-width: 860px) { .login-left { display: flex !important; } }
          @keyframes float {
            0%,100% { transform: translateY(0px) rotate(0deg); }
            33% { transform: translateY(-14px) rotate(1deg); }
            66% { transform: translateY(-7px) rotate(-1deg); }
          }
        `}</style>

        {/* Background geometry */}
        <svg style={{ position:'absolute', inset:0, width:'100%', height:'100%', opacity:0.06 }} viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
          <circle cx="500" cy="100" r="320" fill="white"/>
          <circle cx="80" cy="700" r="240" fill="white"/>
          <circle cx="300" cy="400" r="160" fill="white"/>
        </svg>

        {/* Logo */}
        <div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{
              width:36, height:36, borderRadius:10,
              background:'white', display:'flex', alignItems:'center',
              justifyContent:'center',
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1D1D1F" strokeWidth="2.5" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="9" y1="13" x2="15" y2="13"/>
                <line x1="9" y1="17" x2="13" y2="17"/>
              </svg>
            </div>
            <span style={{ color:'white', fontWeight:700, fontSize:18, letterSpacing:'-0.02em' }}>IDMS</span>
          </div>
        </div>

        {/* Hero text */}
        <div>
          <motion.h1
            initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }}
            transition={{ delay:0.3, duration:0.7, ease:[0.22,1,0.36,1] }}
            style={{
              color:'white', fontSize:52, fontWeight:300,
              lineHeight:1.08, letterSpacing:'-0.04em',
              fontFamily:'var(--font-serif)',
              marginBottom:20,
            }}
          >
            Documents.<br/>
            <em>Intelligently</em><br/>
            managed.
          </motion.h1>
          <motion.p
            initial={{ opacity:0 }} animate={{ opacity:0.55 }}
            transition={{ delay:0.5 }}
            style={{ color:'white', fontSize:15, lineHeight:1.6, maxWidth:340 }}
          >
            A unified platform for document workflows, team permissions, and AI-powered analysis.
          </motion.p>
        </div>

        {/* Feature pills */}
        <motion.div
          initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }}
          transition={{ delay:0.6 }}
          style={{ display:'flex', flexDirection:'column', gap:12 }}
        >
          {['AI document analysis', 'Role-based access control', 'Real-time notifications'].map((f, i) => (
            <div key={f} style={{
              display:'flex', alignItems:'center', gap:12,
              animation:`float ${3.5 + i * 0.4}s ease-in-out ${i * 0.2}s infinite`,
            }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:'rgba(255,255,255,0.5)' }} />
              <span style={{ color:'rgba(255,255,255,0.6)', fontSize:13 }}>{f}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* ── Right panel — form ── */}
      <div style={{
        width:'100%', maxWidth:480,
        display:'flex', flexDirection:'column',
        justifyContent:'center', padding:'48px 40px',
        background:'var(--bg-raised)',
        boxShadow:'-1px 0 0 var(--border)',
      }}>
        <motion.div
          initial={{ opacity:0, y:20 }}
          animate={{ opacity:1, y:0 }}
          transition={{ duration:0.5, ease:[0.22,1,0.36,1] }}
          style={{ maxWidth:360, margin:'0 auto', width:'100%' }}
        >
          {/* Header */}
          <div style={{ marginBottom:36 }}>
            <h2 style={{ fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--text-primary)', marginBottom:6 }}>
              Connexion
            </h2>
            <p style={{ fontSize:14, color:'var(--text-secondary)' }}>
              Accès réservé au personnel autorisé
            </p>
          </div>

          {/* OAuth buttons */}
          {available.length > 0 && (
            <div style={{ marginBottom:28 }}>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {available.map(p => (
                  <a key={p.id} href={oauthUrls[p.id]} style={{
                    display:'flex', alignItems:'center', justifyContent:'center', gap:10,
                    padding:'11px 16px',
                    background:'var(--bg)',
                    border:'1px solid var(--border-mid)',
                    borderRadius:'var(--r-md)',
                    color:'var(--text-primary)',
                    textDecoration:'none', fontSize:14, fontWeight:500,
                    transition:'all 0.15s ease',
                    cursor:'pointer',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background='var(--bg-sunken)'; e.currentTarget.style.borderColor='var(--border-strong)' }}
                  onMouseLeave={e => { e.currentTarget.style.background='var(--bg)'; e.currentTarget.style.borderColor='var(--border-mid)' }}
                  >
                    {p.icon}
                    Continuer avec {p.label}
                  </a>
                ))}
              </div>

              <div style={{ display:'flex', alignItems:'center', gap:14, margin:'24px 0 0' }}>
                <div style={{ flex:1, height:1, background:'var(--border)' }} />
                <span style={{ fontSize:12, color:'var(--text-tertiary)', fontWeight:500 }}>ou</span>
                <div style={{ flex:1, height:1, background:'var(--border)' }} />
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-secondary)', marginBottom:6 }}>
                Identifiant ou email
              </label>
              <input
                className="input"
                type="text" value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="nom_utilisateur ou email@exemple.com"
                required autoComplete="username"
              />
            </div>

            <div style={{ marginBottom:22 }}>
              <label style={{ display:'block', fontSize:13, fontWeight:500, color:'var(--text-secondary)', marginBottom:6 }}>
                Mot de passe
              </label>
              <div style={{ position:'relative' }}>
                <input
                  className="input"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required autoComplete="current-password"
                  style={{ paddingRight:42 }}
                />
                <button type="button" tabIndex={-1} onClick={() => setShowPass(v => !v)}
                  style={{
                    position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                    background:'none', border:'none', cursor:'pointer', padding:4,
                    color:'var(--text-tertiary)', display:'flex', alignItems:'center',
                    transition:'color 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color='var(--text-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.color='var(--text-tertiary)'}
                >
                  {showPass
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity:0, height:0, marginBottom:0 }}
                  animate={{ opacity:1, height:'auto', marginBottom:16 }}
                  exit={{ opacity:0, height:0, marginBottom:0 }}
                  style={{ overflow:'hidden' }}
                >
                  <div style={{
                    padding:'10px 14px', borderRadius:'var(--r-md)',
                    background:'var(--red-soft)',
                    border:'1px solid rgba(255,59,48,0.2)',
                    color:'#C0392B', fontSize:13,
                    display:'flex', alignItems:'center', gap:8,
                  }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    {error}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button type="submit" className="btn-primary" disabled={loading}
              style={{ width:'100%', padding:'12px 20px', fontSize:15 }}
            >
              {loading ? (
                <>
                  <span style={{ width:14, height:14, border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'white', borderRadius:'50%', animation:'spin 0.7s linear infinite', display:'inline-block' }} />
                  Connexion…
                </>
              ) : 'Se connecter'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:28, fontSize:12, color:'var(--text-tertiary)' }}>
            IDMS · Système de gestion documentaire
          </p>
        </motion.div>
      </div>
    </div>
  )
}
