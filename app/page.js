'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
    { id: 'فيزياء', label: 'فيزياء', icon: '⚛️', color: '#E8F4FD', border: '#90CAF9', text: '#1565C0' },
    { id: 'كيمياء', label: 'كيمياء', icon: '🧪', color: '#F3E5F5', border: '#CE93D8', text: '#6A1B9A' },
    { id: 'رياضيات', label: 'رياضيات', icon: '📐', color: '#E8F5E9', border: '#A5D6A7', text: '#2E7D32' },
    { id: 'احياء', label: 'احياء', icon: '🧬', color: '#FFF3E0', border: '#FFCC80', text: '#E65100' },
    { id: 'كل شيء', label: 'كل شيء', icon: '🌟', color: '#FFF8E1', border: '#FFE082', text: '#F57F17' },
]

export default function Home() {
    const router = useRouter()
    const [user, setUser] = useState(null)
    const [selected, setSelected] = useState(null)
    const [mode, setMode] = useState(null) // 'solo' | 'multi'

    useEffect(() => {
        const u = localStorage.getItem('user')
        if (!u) return router.push('/login')
        setUser(JSON.parse(u))
    }, [])

    const choose = (cat) => {
        setSelected(cat)
        setMode(null)
    }

    const play = (m) => {
        if (!selected) return
        localStorage.setItem('category', selected.id)
        router.push(m === 'solo' ? '/solo' : '/multiplayer')
    }

    const logout = () => {
        localStorage.clear()
        router.push('/login')
    }

    if (!user) return null

    return (
        <div style={s.page}>

            {/* Header */}
            <div style={s.header}>
                <div style={s.logo}>
                    <span style={s.logoIcon}>⚔️</span>
                    <span style={s.logoText}>ملحمة التحصيلي</span>
                </div>
                <div style={s.headerRight}>
                    <div style={s.userChip}>
                        <div style={s.avatar}>{user.username.slice(0, 2).toUpperCase()}</div>
                        <span style={s.headerUsername}>{user.username}</span>
                        <span style={s.xpBadge}>⭐ {user.xp || 0}</span>
                    </div>
                    <button onClick={logout} style={s.logoutBtn}>خروج</button>
                </div>
            </div>

            {/* Hero */}
            <div style={s.hero}>
                <div style={s.heroTitle}>اختر المادة</div>
                <div style={s.heroSub}>ثم اختر طريقة اللعب</div>
            </div>

            {/* Categories */}
            <div style={s.grid}>
                {CATEGORIES.map((cat) => {
                    const isSelected = selected?.id === cat.id
                    return (
                        <button
                            key={cat.id}
                            onClick={() => choose(cat)}
                            style={{
                                ...s.card,
                                background: isSelected ? cat.color : 'var(--color-background-primary, #fff)',
                                border: isSelected
                                    ? '2px solid ' + cat.border
                                    : '1px solid var(--color-border-tertiary, #e5e5e5)',
                                transform: isSelected ? 'translateY(-4px)' : 'translateY(0)',
                                boxShadow: isSelected
                                    ? '0 8px 24px rgba(0,0,0,0.10)'
                                    : '0 1px 4px rgba(0,0,0,0.04)',
                            }}
                        >
                            <div style={s.cardIcon}>{cat.icon}</div>
                            <div style={{
                                ...s.cardLabel,
                                color: isSelected ? cat.text : 'var(--color-text-primary, #111)',
                            }}>
                                {cat.label}
                            </div>
                            {isSelected && (
                                <div style={{ ...s.checkBadge, background: cat.border }}>✓</div>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Mode picker — slides in when category selected */}
            {selected && (
                <div style={s.modeRow}>
                    <div style={s.modeLabel}>
                        العب <strong>{selected.label}</strong> كـ:
                    </div>
                    <div style={s.modeBtns}>
                        <button onClick={() => play('solo')} style={s.soloBtn}>
                            <span style={s.modeBtnIcon}>🎯</span>
                            <div>
                                <div style={s.modeBtnTitle}>منفرد</div>
                                <div style={s.modeBtnSub}>تدرب بنفسك</div>
                            </div>
                        </button>
                        <button onClick={() => play('multi')} style={s.multiBtn}>
                            <span style={s.modeBtnIcon}>⚔️</span>
                            <div>
                                <div style={s.modeBtnTitle}>1vs1</div>
                                <div style={s.modeBtnSub}>تحدى خصم</div>
                            </div>
                        </button>
                    </div>
                </div>
            )}

        </div>
    )
}

const s = {
    page: {
        fontFamily: "var(--font-dm-sans), sans-serif",
        minHeight: '100vh',
        background: 'var(--color-background-secondary, #f7f7f7)',
        direction: 'rtl',
    },
    header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        background: 'var(--color-background-primary, #fff)',
        borderBottom: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
    },
    logo: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
    },
    logoIcon: { fontSize: 24 },
    logoText: {
        fontFamily: "var(--font-syne), sans-serif",
        fontWeight: 800,
        fontSize: 18,
    },
    headerRight: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
    },
    userChip: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'var(--color-background-secondary, #f5f5f5)',
        border: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
        borderRadius: 100,
        padding: '5px 12px 5px 6px',
    },
    avatar: {
        width: 28, height: 28,
        borderRadius: '50%',
        background: '#CECBF6',
        color: '#3C3489',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "var(--font-syne), sans-serif",
        fontSize: 11, fontWeight: 700,
    },
    headerUsername: { fontSize: 13, fontWeight: 600 },
    xpBadge: {
        fontSize: 12,
        color: '#854F0B',
        background: '#FAEEDA',
        padding: '2px 8px',
        borderRadius: 100,
        fontWeight: 700,
    },
    logoutBtn: {
        background: 'none',
        border: '0.5px solid var(--color-border-tertiary, #e5e5e5)',
        borderRadius: 8,
        padding: '6px 14px',
        fontSize: 13,
        color: '#888',
        cursor: 'pointer',
        fontFamily: "var(--font-dm-sans), sans-serif",
    },
    hero: {
        textAlign: 'center',
        padding: '2.5rem 1rem 1.5rem',
    },
    heroTitle: {
        fontFamily: "var(--font-syne), sans-serif",
        fontSize: 32,
        fontWeight: 800,
        marginBottom: 6,
    },
    heroSub: {
        fontSize: 15,
        color: '#888',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '1rem',
        maxWidth: 900,
        margin: '0 auto',
        padding: '0 1.5rem 1.5rem',
    },
    card: {
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
        padding: '1.75rem 1rem',
        borderRadius: 16,
        cursor: 'pointer',
        transition: 'transform 0.18s, box-shadow 0.18s, border 0.18s, background 0.18s',
        fontFamily: "var(--font-dm-sans), sans-serif",
    },
    cardIcon: { fontSize: 36 },
    cardLabel: {
        fontFamily: "var(--font-syne), sans-serif",
        fontWeight: 700,
        fontSize: 15,
    },
    checkBadge: {
        position: 'absolute',
        top: 10, left: 10,
        width: 20, height: 20,
        borderRadius: '50%',
        color: '#fff',
        fontSize: 11,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700,
    },
    modeRow: {
        maxWidth: 900,
        margin: '0 auto',
        padding: '0 1.5rem 3rem',
    },
    modeLabel: {
        fontSize: 15,
        color: '#555',
        marginBottom: 14,
        textAlign: 'center',
    },
    modeBtns: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        maxWidth: 500,
        margin: '0 auto',
    },
    soloBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '1.25rem 1.5rem',
        background: 'var(--color-background-primary, #fff)',
        border: '1px solid var(--color-border-tertiary, #e5e5e5)',
        borderRadius: 14,
        cursor: 'pointer',
        fontFamily: "var(--font-dm-sans), sans-serif",
        textAlign: 'right',
        transition: 'box-shadow 0.15s, transform 0.15s',
    },
    multiBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '1.25rem 1.5rem',
        background: '#111',
        border: '1px solid #111',
        borderRadius: 14,
        cursor: 'pointer',
        fontFamily: "var(--font-dm-sans), sans-serif",
        textAlign: 'right',
        color: '#fff',
        transition: 'box-shadow 0.15s, transform 0.15s',
    },
    modeBtnIcon: { fontSize: 28, flexShrink: 0 },
    modeBtnTitle: {
        fontFamily: "var(--font-syne), sans-serif",
        fontWeight: 700,
        fontSize: 16,
        marginBottom: 2,
    },
    modeBtnSub: {
        fontSize: 12,
        opacity: 0.6,
    },
}