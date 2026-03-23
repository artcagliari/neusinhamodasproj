import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { PropsWithChildren } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import type { AuthUser, UserRole } from '../../types/auth'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signOut: async () => undefined,
})

async function resolveRole(session: Session): Promise<UserRole> {
  if (!supabase) return 'customer'
  const roleFromMeta = (session.user.app_metadata.role ?? session.user.user_metadata.role) as
    | UserRole
    | undefined
  if (roleFromMeta === 'admin' || roleFromMeta === 'customer') return roleFromMeta

  const { data } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .maybeSingle()

  return data?.role === 'admin' ? 'admin' : 'customer'
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const loadSession = async () => {
      if (!supabase) {
        if (mounted) setLoading(false)
        return
      }
      const { data } = await supabase.auth.getSession()
      const session = data.session
      if (!session) {
        if (mounted) {
          setUser(null)
          setLoading(false)
        }
        return
      }
      const role = await resolveRole(session)
      if (mounted) {
        setUser({
          id: session.user.id,
          email: session.user.email ?? '',
          role,
        })
        setLoading(false)
      }
    }

    void loadSession()

    const { data: subscription } = supabase?.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return
      if (!session) {
        setUser(null)
        setLoading(false)
        return
      }
      const role = await resolveRole(session)
      setUser({ id: session.user.id, email: session.user.email ?? '', role })
      setLoading(false)
    }) ?? { data: { subscription: { unsubscribe: () => undefined } } }

    return () => {
      mounted = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      signOut: async () => {
        await supabase?.auth.signOut()
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
