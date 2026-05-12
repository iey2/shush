import { supabase } from './supabase'

export const findMatch = async (user) => {
    const elo = user.elo || 1000

    const { data: opponent } = await supabase
        .from('queue')
        .select('*')
        .neq('username', user.username)
        .gte('elo', elo - 200)
        .lte('elo', elo + 200)
        .limit(1)
        .single()

    if (opponent) {
        const { data: room } = await supabase
            .from('rooms')
            .insert({
                player1: user.username,
                player2: opponent.username,
                status: 'live'
            })
            .select()
            .single()

        await supabase.from('queue').delete().eq('username', opponent.username)
        await supabase.from('queue').delete().eq('username', user.username)

        return room
    }

    await supabase.from('queue').upsert(
        { username: user.username, elo: elo },
        { onConflict: 'username' }
    )

    return null
}

export const waitForMatch = (username, onMatch) => {
    const interval = setInterval(async () => {
        const { data: room } = await supabase
            .from('rooms')
            .select('*')
            .or('player1.eq.' + username + ',player2.eq.' + username)
            .eq('status', 'live')
            .order('created_at', { ascending: false })
            .limit(1)
            .single()

        if (room) {
            clearInterval(interval)
            await supabase.from('queue').delete().eq('username', username)
            onMatch(room)
        }
    }, 2000)

    return () => clearInterval(interval)
}