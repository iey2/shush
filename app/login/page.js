'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Login() {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [mode, setMode] = useState('login')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const register = async () => {
        if (!username || !password) return setError('Fill in both fields')
        setLoading(true)
        setError('')

        const { data: existing } = await supabase
            .from('users')
            .select('username')
            .eq('username', username)
            .maybeSingle()

        if (existing) {
            setLoading(false)
            return setError('Username already taken')
        }

        const { error: err } = await supabase.from('users').insert([{ username, password }])
        setLoading(false)

        if (err) return setError('Registration failed')
        setError('')
        setMode('login')
    }

    const login = async () => {
        if (!username || !password) return setError('Fill in both fields')
        setLoading(true)
        setError('')

        const { data } = await supabase
            .from('users')
            .select('*')
            .eq('username', username)
            .eq('password', password)
            .maybeSingle()

        setLoading(false)

        if (!data) return setError('Wrong username or password')

        localStorage.setItem('user', JSON.stringify(data))
        window.location.href = '/'
    }

    const submit = mode === 'login' ? login : register

    return (
        <div style={s.page}>

            <div style={s.card}>

                {/* Logo / title */}
                <div style={s.logoRow}>
                    <div style={s.logoIcon}>⚔️</div>
                    <div>
                        <div style={s.logoTitle}>Tahsili Arena</div>
                        <div style={s.logoSub}>Compete. Learn. Win.</div>
                    </div>
                </div>

                {/* Tab switcher */}
                <div style={s.tabs}>
                    <button
                        onClick={() => { setMode('login'); setError('') }}
                        style={{ ...s.tab, ...(mode === 'login' ? s.tabActive : {}) }}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => { setMode('register'); setError('') }}
                        style={{ ...s.tab, ...(mode === 'register' ? s.tabActive : {}) }}
                    >
                        Register
                    </button>
                </div>

                {/* Fields */}
                <div style={s.fields}>
                    <div style={s.fieldWrap}>
                        <label style={s.label}>Username</label>
                        <input
                            style={s.input}
                            placeholder="your_username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submit()}
                            autoComplete="username"
                        />
                    </div>
                    <div style={s.fieldWrap}>
                        <label style={s.label}>Password</label>
                        <input
                            style={s.input}
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submit()}
                            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                        />
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div style={s.error}>{error}</div>
                )}

                {/* Submit */}
                <button
                    onClick={submit}
                    disabled={loading}
                    style={{ ...s.submitBtn, opacity: loading ? 0.6 : 1 }}
                >
                    {loading
                        ? 'Please wait…'
                        : mode === 'login' ? 'Enter the arena →' : 'Create account →'}
                </button>

                {/* Mode hint */}
                <div style={s.hint}>
                    {mode === 'login'
                        ? "Don't have an account? "
                        : 'Already have an account? '}
                    <button
                        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
                        style={s.hintLink}
                    >
                        {mode === 'login' ? 'Register' : 'Login'}
                    </button>
                </div>

            </div>
        </div>
    )
}

const s = {
    page: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-background-primary, #f9f9f9)',
        fontFamily: "var(--font-dm-sans), sans-serif",
        padding: '1rem',
    },
    card: {
        width: '100%',
        maxWidth: 380,
        background: 'var(--color-background-primary, #ffffff)',
        border: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
        borderRadius: 16,
        padding: '2rem',
        boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
    },
    logoRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        marginBottom: '1.75rem',
    },
    logoIcon: {
        fontSize: 32,
    },
    logoTitle: {
        fontFamily: "var(--font-syne), sans-serif",
        fontWeight: 800,
        fontSize: 20,
    },
    logoSub: {
        fontSize: 12,
        color: '#888',
        marginTop: 1,
    },
    tabs: {
        display: 'flex',
        background: 'var(--color-background-secondary, #f5f5f5)',
        borderRadius: 8,
        padding: 3,
        marginBottom: '1.5rem',
    },
    tab: {
        flex: 1,
        padding: '7px 0',
        border: 'none',
        background: 'transparent',
        borderRadius: 6,
        fontSize: 13,
        fontWeight: 500,
        color: '#888',
        cursor: 'pointer',
        fontFamily: "var(--font-dm-sans), sans-serif",
        transition: 'background 0.15s, color 0.15s',
    },
    tabActive: {
        background: 'var(--color-background-primary, #fff)',
        color: 'var(--color-text-primary, #111)',
        fontWeight: 700,
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
    },
    fields: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        marginBottom: '1rem',
    },
    fieldWrap: {
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
    },
    label: {
        fontSize: 12,
        fontWeight: 500,
        color: '#555',
        letterSpacing: '0.02em',
    },
    input: {
        padding: '10px 12px',
        borderRadius: 8,
        border: '0.5px solid var(--color-border-tertiary, #e0e0e0)',
        background: 'var(--color-background-secondary, #fafafa)',
        fontSize: 14,
        color: 'var(--color-text-primary, #111)',
        outline: 'none',
        fontFamily: "var(--font-dm-sans), sans-serif",
        width: '100%',
        boxSizing: 'border-box',
    },
    error: {
        fontSize: 13,
        color: '#C0392B',
        background: '#FDEDED',
        border: '0.5px solid #F5C6C6',
        borderRadius: 8,
        padding: '8px 12px',
        marginBottom: '0.75rem',
    },
    submitBtn: {
        width: '100%',
        padding: '12px',
        background: '#111',
        color: '#fff',
        border: 'none',
        borderRadius: 8,
        fontFamily: "var(--font-syne), sans-serif",
        fontSize: 14,
        fontWeight: 700,
        letterSpacing: '0.04em',
        cursor: 'pointer',
        marginBottom: '1rem',
        transition: 'opacity 0.15s',
    },
    hint: {
        fontSize: 12,
        color: '#888',
        textAlign: 'center',
    },
    hintLink: {
        background: 'none',
        border: 'none',
        color: '#534AB7',
        fontWeight: 700,
        fontSize: 12,
        cursor: 'pointer',
        padding: 0,
        fontFamily: "var(--font-dm-sans), sans-serif",
    },
}