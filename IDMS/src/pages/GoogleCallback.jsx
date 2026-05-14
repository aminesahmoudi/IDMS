import React, { useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api, { tokenStorage } from '../api/axios'

export default function GoogleCallback() {
  const navigate    = useNavigate()
  const location    = useLocation()
  const { fetchMe } = useAuth()
  const didRun      = useRef(false)

  useEffect(() => {
    if (didRun.current) return
    didRun.current = true

    const params = new URLSearchParams(location.search)

    // ── New flow: allauth → JWTRedirectView passes tokens directly in URL ────
    const access  = params.get('access')
    const refresh = params.get('refresh')

    if (access && refresh) {
      tokenStorage.setTokens(access, refresh)
      api.defaults.headers.common.Authorization = `Bearer ${access}`
      fetchMe()
        .then((user) => {
          navigate(user?.role === 'admin' ? '/admin' : '/employe', { replace: true })
        })
        .catch(() => navigate('/?error=google_failed', { replace: true }))
      return
    }

    // ── Legacy flow: code exchange (fallback) ────────────────────────────────
    const code  = params.get('code')
    const error = params.get('error')

    if (error) { navigate(`/?error=${encodeURIComponent(error)}`); return }
    if (!code)  { navigate('/'); return }

    fetch('/auth/google/', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        redirect_uri: `${window.location.origin}/auth/callback`,
      }),
    })
      .then((res) => {
        if (!res.ok) return res.json().then((d) => Promise.reject(d))
        return res.json()
      })
      .then(({ access, refresh }) => {
        tokenStorage.setTokens(access, refresh)
        api.defaults.headers.common.Authorization = `Bearer ${access}`
        return fetchMe()
      })
      .then((user) => {
        navigate(user?.role === 'admin' ? '/admin' : '/employe', { replace: true })
      })
      .catch((err) => {
        console.error('Google OAuth failed:', err)
        navigate('/?error=google_failed', { replace: true })
      })
  }, [location, navigate, fetchMe])

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', minHeight: '100vh',
      background: '#0A0F1E', color: '#fff', fontFamily: 'Inter, sans-serif', gap: '1rem',
    }}>
      <div style={{
        width: 44, height: 44,
        border: '3px solid rgba(0,212,255,0.15)',
        borderTop: '3px solid #00D4FF',
        borderRadius: '50%',
        animation: 'spin 0.9s linear infinite',
      }} />
      <p style={{ margin: 0, color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>
        Finalisation de la connexion Google…
      </p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
