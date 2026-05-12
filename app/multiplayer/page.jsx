'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { findMatch, waitForMatch } from '@/lib/matchmaking'
import { subscribeRoom } from '@/lib/realtime'

const OPTION_KEYS = ['A', 'B', 'C', 'D']

async function loadQuestions(category) {
    if (category && category !== 'كل شيء') {
        const { data } = await supabase
            .from('questions')
            .select('*')
            .eq('subject', category)
        if (data && data.length > 0) {
            return data.sort(() => Math.random() - 0.5)
        }
    }
    const { data } = await supabase.from('questions').select('*')
    return (data || []).sort(() => Math.random() - 0.5)
}

export default function Multiplayer() {
    const router = useRouter()
    const [user, setUser] = useState(null)
    const [room, setRoom] = useState(null)
    const [questions, setQuestions] = useState([])
    const [index, setIndex] = useState(0)
    const [selected, setSelected] = useState(null)
    const [winner, setWinner] = useState(null)
    const [xp, setXp] = useState(0)
    const [streak, setStreak] = useState(0)
    const [leaderboard, setLeaderboard] = useState([])
    const [showXpFlash, setShowXpFlash] = useState(false)
    const [xpFlashKey, setXpFlashKey] = useState(0)
    const [waitingDots, setWaitingDots] = useState('')
    const [category, setCategory] = useState('')

    const q = questions?.[index]

    useEffect(() => {
        const u = localStorage.getItem('user')
        if (!u) return router.push('/login')
        const parsed = JSON.parse(u)
        setUser(parsed)
        setXp(parsed.xp || 0)
        setStreak(parsed.streak || 0)
        setCategory(localStorage.getItem('category') || 'كل شيء')
    }, [])

    useEffect(() => {
        if (!category) return
        loadQuestions(category).then(setQuestions)
    }, [category])

    useEffect(() => {
        const loadBoard = async () => {
            const { data } = await supabase
                .from('users').select('username,xp')
                .order('xp', { ascending: false }).limit(5)
            setLeaderboard(data || [])
        }
        loadBoard()
    }, [xp])

    useEffect(() => {
        if (!user) return
        let stopWaiting = null
        const start = async () => {
            const r = await findMatch(user)
            if (r) {
                setRoom(r)
            } else {
                stopWaiting = waitForMatch(user.username, (matchedRoom) => setRoom(matchedRoom))
            }
        }
        start()
        return () => {
            if (stopWaiting) stopWaiting()
            supabase.from('queue').delete().eq('username', user.username)
        }
    }, [user])

    useEffect(() => {
        if (room) return
        const interval = setInterval(() => {
            setWaitingDots((d) => d.length >= 3 ? '' : d + '.')
        }, 500)
        return () => clearInterval(interval)
    }, [room])

    useEffect(() => {
        if (!room) return
        const channel = subscribeRoom(room.id, (payload) => {
            if (payload.new.winner) setWinner(payload.new.winner)
        })
        return () => supabase.removeChannel(channel)
    }, [room])

    const answer = async (opt) => {
        if (selected || winner || !q) return
        playClick()
        setSelected(opt)
        const correct = opt.trim() === q.correct_answer?.trim()
        if (correct) {
            playSuccess()
            const newXP = xp + 25
            setXp(newXP)
            setStreak((s) => s + 1)
            setShowXpFlash(true)
            setXpFlashKey((k) => k + 1)
            setTimeout(() => setShowXpFlash(false), 800)
            await supabase.from('users').update({ xp: newXP }).eq('username', user.username)
            await supabase.from('rooms').update({ winner: user.username }).eq('id', room.id).is('winner', null)
        } else {
            playFail()
            setStreak(0)
        }
    }

    const next = () => { setSelected(null); setIndex((p) => (p + 1) % questions.length) }

    if (!user || !questions.length) {
        return (
            <div style={styles.fullCenter}>
                <div style={styles.loadCard}>
                    <div style={styles.loadText}>جاري التحميل...</div>
                </div>
            </div>
        )
    }

    if (!room) {
        return (
            <div style={styles.fullCenter}>
                <div style={styles.loadCard}>
                    <div style={styles.searchIcon}>🔍</div>
                    <div style={styles.loadTitle}>البحث عن خصم{waitingDots}</div>
                    <div style={styles.loadSub}>انت في قائمة الانتظار</div>
                    <div style={styles.catPill}>{category}</div>
                    <div style={styles.queueBar}><div style={styles.queueFill} /></div>
                    <button onClick={() => router.push('/')} style={styles.cancelBtn}>الغاء</button>
                </div>
            </div>
        )
    }

    let options = []
    try { options = typeof q.options === 'string' ? JSON.parse(q.options) : q.options } catch { options = [] }

    const opponent = room.player1 === user.username ? room.player2 : room.player1
    const userRank = leaderboard.findIndex((u) => u.username === user.username) + 1
    const MILESTONE = Math.ceil(xp / 500) * 500 || 500
    const milestoneProgress = Math.min(100, (xp / MILESTONE) * 100)

    return (
        <div style={styles.wrap}>

            {showXpFlash && (
                <div key={xpFlashKey} style={styles.xpFlash}
                    ref={(el) => { if (el) setTimeout(() => { el.style.opacity = '1' }, 10) }}>
                    +25 XP
                </div>
            )}

            {winner && (
                <div style={{
                    ...styles.winnerBanner,
                    background: winner === user.username ? '#EAF3DE' : '#FCEBEB',
                    borderColor: winner === user.username ? '#97C459' : '#F09595',
                    color: winner === user.username ? '#3B6D11' : '#A32D2D',
                }}>
                    {winner === user.username ? '🏆 فزت في هذه الجولة!' : `💀 ${winner} فاز في هذه الجولة`}
                </div>
            )}

            <div style={styles.hud}>
                <button onClick={() => router.push('/')} style={styles.backBtn}>← الرئيسية</button>
                <div style={styles.hudUser}>
                    <div style={styles.avatar}>{user.username.slice(0, 2).toUpperCase()}</div>
                    <div>
                        <div style={styles.username}>{user.username}</div>
                        {userRank > 0 && <div style={styles.rankLabel}>المرتبة #{userRank}</div>}
                    </div>
                </div>
                <div style={styles.vsChip}>ضد <strong>{opponent}</strong></div>
                <div style={styles.hudStats}>
                    <div style={styles.stat}>
                        <span style={styles.statLabel}>Streak</span>
                        <span style={styles.statVal}>{streak}</span>
                    </div>
                    <div style={styles.statDivider} />
                    <div style={styles.stat}>
                        <span style={styles.statLabel}>XP</span>
                        <span style={{ ...styles.statVal, color: '#EF9F27' }}>{xp}</span>
                    </div>
                </div>
            </div>

            <div style={styles.grid}>
                <div style={styles.questionCard}>
                    <div style={styles.qMeta}>
                        <span style={styles.qBadge}>سؤال {index + 1} / {questions.length}</span>
                        <div style={styles.progressBar}>
                            <div style={{ ...styles.progressFill, width: `${((index + 1) / questions.length) * 100}%` }} />
                        </div>
                    </div>
                    <div style={styles.questionText}>{q.question}</div>
                    <div style={styles.options}>
                        {options.map((opt, i) => {
                            const optTrim = opt?.toString().trim()
                            const correctTrim = q.correct_answer?.toString().trim()
                            const selectedTrim = selected?.toString().trim()
                            let btnStyle = { ...styles.optionBtn }
                            let keyStyle = { ...styles.optionKey }
                            if (selected) {
                                if (optTrim === correctTrim) {
                                    btnStyle = { ...btnStyle, ...styles.optionCorrect }
                                    keyStyle = { ...keyStyle, ...styles.keyCorrect }
                                } else if (optTrim === selectedTrim) {
                                    btnStyle = { ...btnStyle, ...styles.optionWrong }
                                    keyStyle = { ...keyStyle, ...styles.keyWrong }
                                }
                                btnStyle.cursor = 'default'
                            }
                            return (
                                <button key={i} onClick={() => answer(opt)} style={btnStyle}>
                                    <div style={keyStyle}>{OPTION_KEYS[i]}</div>
                                    <span style={{ fontSize: 14 }}>{opt}</span>
                                </button>
                            )
                        })}
                    </div>
                    {streak >= 2 && <div style={styles.streakBadge}>🔥 {streak} اجابات متتالية!</div>}
                    {selected && !winner && (
                        <button onClick={next} style={styles.nextBtn}>
                            {selected.trim() === q.correct_answer?.trim() ? 'السؤال التالي →' : 'تخطي →'}
                        </button>
                    )}
                </div>

                <div style={styles.sidebar}>
                    <div style={styles.sideCard}>
                        <div style={styles.sideTitle}>المتصدرون</div>
                        {leaderboard.map((u, i) => (
                            <div key={i} style={styles.lbRow}>
                                <div style={{ ...styles.lbRank, color: i === 0 ? '#EF9F27' : '#888' }}>{i + 1}</div>
                                <div style={{ ...styles.lbName, ...(u.username === user.username ? styles.lbNameYou : {}) }}>
                                    {u.username}{u.username === user.username ? ' (انت)' : ''}
                                </div>
                                <div style={styles.lbXp}>{u.xp}</div>
                            </div>
                        ))}
                    </div>
                    <div style={styles.milestoneCard}>
                        <div style={styles.milestoneLabel}>الهدف القادم</div>
                        <div style={styles.milestoneTarget}>{MILESTONE} XP</div>
                        <div style={styles.milestoneBg}>
                            <div style={{ ...styles.milestoneFill, width: `${milestoneProgress}%` }} />
                        </div>
                        <div style={styles.milestoneRemain}>{MILESTONE - xp} XP متبقي</div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const styles = {
    wrap: { fontFamily: "var(--font-dm-sans),sans-serif", maxWidth: 860, margin: '0 auto', padding: '1.5rem 1rem', position: 'relative', direction: 'rtl' },
    fullCenter: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "var(--font-dm-sans),sans-serif" },
    loadCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, background: 'var(--color-background-primary,#fff)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 16, padding: '2.5rem 3rem', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', direction: 'rtl' },
    searchIcon: { fontSize: 40 },
    loadTitle: { fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 18, minWidth: 220, textAlign: 'center' },
    loadSub: { fontSize: 13, color: '#888' },
    loadText: { fontSize: 15, color: '#888' },
    catPill: { fontSize: 13, fontWeight: 700, background: '#EEF2FF', color: '#4338CA', padding: '4px 16px', borderRadius: 100, border: '0.5px solid #C7D2FE' },
    queueBar: { width: 180, height: 3, background: '#eee', borderRadius: 99, overflow: 'hidden', marginTop: 4 },
    queueFill: { height: '100%', width: '60%', background: '#EF9F27', borderRadius: 99 },
    cancelBtn: { marginTop: 8, background: 'none', border: '0.5px solid #e5e5e5', borderRadius: 8, padding: '7px 20px', fontSize: 13, color: '#888', cursor: 'pointer', fontFamily: "var(--font-dm-sans),sans-serif" },
    xpFlash: { position: 'fixed', top: '38%', left: '50%', transform: 'translateX(-50%)', fontFamily: "var(--font-syne),sans-serif", fontSize: 48, fontWeight: 800, color: '#EF9F27', pointerEvents: 'none', zIndex: 99, opacity: 0, transition: 'opacity 0.15s ease' },
    winnerBanner: { padding: '12px 20px', borderRadius: 10, border: '0.5px solid', fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 15, marginBottom: '1rem', textAlign: 'center' },
    hud: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--color-background-primary,#fff)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 12, padding: '0.75rem 1.25rem', marginBottom: '1rem', gap: 12, flexWrap: 'wrap' },
    backBtn: { background: 'none', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 8, padding: '6px 12px', fontSize: 13, color: '#888', cursor: 'pointer', fontFamily: "var(--font-dm-sans),sans-serif" },
    hudUser: { display: 'flex', alignItems: 'center', gap: 10 },
    avatar: { width: 38, height: 38, borderRadius: '50%', background: '#CECBF6', color: '#3C3489', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "var(--font-syne),sans-serif", fontSize: 13, fontWeight: 700, flexShrink: 0 },
    username: { fontFamily: "var(--font-syne),sans-serif", fontWeight: 700, fontSize: 15 },
    rankLabel: { fontSize: 12, color: '#888' },
    vsChip: { fontSize: 13, color: '#888', background: 'var(--color-background-secondary,#f5f5f5)', padding: '4px 14px', borderRadius: 100, border: '0.5px solid var(--color-border-tertiary,#e5e5e5)' },
    hudStats: { display: 'flex', gap: '1.5rem', alignItems: 'center' },
    stat: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 },
    statLabel: { fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.08em' },
    statVal: { fontFamily: "var(--font-syne),sans-serif", fontSize: 18, fontWeight: 800 },
    statDivider: { width: 0.5, height: 30, background: 'var(--color-border-tertiary,#e5e5e5)' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 200px', gap: '1rem' },
    questionCard: { background: 'var(--color-background-primary,#fff)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 12, padding: '1.5rem' },
    qMeta: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1rem' },
    qBadge: { fontSize: 11, fontWeight: 500, color: '#888', background: 'var(--color-background-secondary,#f5f5f5)', padding: '4px 10px', borderRadius: 100, whiteSpace: 'nowrap' },
    progressBar: { flex: 1, height: 4, background: '#f0f0f0', borderRadius: 99, overflow: 'hidden' },
    progressFill: { height: '100%', background: '#EF9F27', borderRadius: 99, transition: 'width 0.4s ease' },
    questionText: { fontFamily: "var(--font-syne),sans-serif", fontSize: 18, fontWeight: 700, lineHeight: 1.55, marginBottom: '1.25rem' },
    options: { display: 'flex', flexDirection: 'column', gap: 8 },
    optionBtn: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--color-background-secondary,#f5f5f5)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 8, cursor: 'pointer', fontFamily: "var(--font-dm-sans),sans-serif", textAlign: 'right', width: '100%', transition: 'background 0.15s' },
    optionCorrect: { background: '#EAF3DE', border: '0.5px solid #97C459' },
    optionWrong: { background: '#FCEBEB', border: '0.5px solid #F09595', opacity: 0.75 },
    optionKey: { width: 24, height: 24, borderRadius: 6, background: 'var(--color-background-primary,#fff)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 500, color: '#888', flexShrink: 0 },
    keyCorrect: { background: '#639922', border: '0.5px solid #639922', color: '#fff' },
    keyWrong: { background: '#E24B4A', border: '0.5px solid #E24B4A', color: '#fff' },
    streakBadge: { display: 'inline-flex', alignItems: 'center', gap: 5, background: '#FAEEDA', borderRadius: 100, padding: '4px 12px', fontFamily: "var(--font-syne),sans-serif", fontSize: 13, fontWeight: 700, color: '#854F0B', marginTop: 12 },
    nextBtn: { marginTop: '1.25rem', width: '100%', padding: '12px', background: '#111', color: '#fff', border: 'none', borderRadius: 8, fontFamily: "var(--font-syne),sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: '0.04em', cursor: 'pointer' },
    sidebar: { display: 'flex', flexDirection: 'column', gap: '1rem' },
    sideCard: { background: 'var(--color-background-primary,#fff)', border: '0.5px solid var(--color-border-tertiary,#e5e5e5)', borderRadius: 12, padding: '1rem 1.25rem' },
    sideTitle: { fontFamily: "var(--font-syne),sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: '0.07em', color: '#888', textTransform: 'uppercase', marginBottom: 12 },
    lbRow: { display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: '0.5px solid var(--color-border-tertiary,#e5e5e5)' },
    lbRank: { fontFamily: "var(--font-syne),sans-serif", fontSize: 12, fontWeight: 800, width: 16, textAlign: 'center', flexShrink: 0 },
    lbName: { fontSize: 13, fontWeight: 500, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    lbNameYou: { color: '#534AB7', fontWeight: 700 },
    lbXp: { fontFamily: "var(--font-syne),sans-serif", fontSize: 12, fontWeight: 700, color: '#854F0B', background: '#FAEEDA', padding: '2px 8px', borderRadius: 100 },
    milestoneCard: { background: 'var(--color-background-secondary,#f5f5f5)', border: '0.5px dashed #ccc', borderRadius: 12, padding: '1rem 1.25rem' },
    milestoneLabel: { fontSize: 12, color: '#888', fontWeight: 500, marginBottom: 4 },
    milestoneTarget: { fontFamily: "var(--font-syne),sans-serif", fontSize: 22, fontWeight: 800, marginBottom: 10 },
    milestoneBg: { height: 4, background: '#e5e5e5', borderRadius: 99, overflow: 'hidden' },
    milestoneFill: { height: '100%', background: '#EF9F27', borderRadius: 99, transition: 'width 0.5s ease' },
    milestoneRemain: { fontSize: 11, color: '#888', marginTop: 6 },
}