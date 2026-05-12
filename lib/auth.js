import { supabase } from './supabase'

export const signIn = async (email) => {
  const { data, error } = await supabase.auth.signInWithOtp({
    email
  })
  return { data, error }
}

export const signOut = async () => {
  return await supabase.auth.signOut()
}

export const getUser = async () => {
  const { data } = await supabase.auth.getUser()
  return data?.user
}