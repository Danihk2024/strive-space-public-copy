import { supabase } from './supabaseClient'

const API_URL = import.meta.env.VITE_API_URL

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession()
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session?.access_token}`,
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error((await res.json()).error ?? 'Request failed')
  return res.json()
}