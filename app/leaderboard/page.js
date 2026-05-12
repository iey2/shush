'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function Leaderboard() {

  const [users, setUsers] = useState([])

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('users')
        .select('username,xp')
        .order('xp', { ascending: false })

      setUsers(data || [])
    }

    load()
  }, [])

  return (
    <div className="p-6 bg-black text-white min-h-screen">

      <h1 className="mb-4">🏆 Leaderboard</h1>

      {users.map((u, i) => (
        <div
          key={i}
          className="flex justify-between p-2 bg-zinc-900 mb-2 rounded"
        >
          <span>{i + 1}. {u.username}</span>
          <span>⭐ {u.xp}</span>
        </div>
      ))}

    </div>
    )
        < div className = { ui.card } >

            <h3 className="mb-4 text-lg">🏆 Global Rank</h3>

    {
        leaderboard.map((u, i) => (
            <div
                key={i}
                className="flex justify-between p-3 rounded-2xl bg-zinc-800 mb-2 hover:bg-zinc-700 transition"
            >
                <span>
                    {i === 0 ? "👑" : "🔥"} {u.username}
                </span>

                <span className={ui.glowText}>
                    {u.xp} XP
                </span>
            </div>
        ))
    }

</div >
}