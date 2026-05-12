import { supabase } from './supabase'

export const subscribeRoom = (roomId, callback) => {

    return supabase
        .channel(`room-${roomId}`)

        .on(
            'postgres_changes',
            {
                event: '*',
                schema: 'public',
                table: 'rooms',
                filter: `id=eq.${roomId}`
            },
            callback
        )

        .subscribe()
}