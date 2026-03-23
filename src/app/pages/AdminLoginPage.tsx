import { z } from 'zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'

const schema = z.object({
  email: z.string().email('Email invalido'),
  password: z.string().min(6, 'Minimo de 6 caracteres'),
})

type FormData = z.infer<typeof schema>

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const form = useForm<FormData>({ resolver: zodResolver(schema), mode: 'onSubmit' })
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onSubmit = async (values: FormData) => {
    setErrorMessage(null)
    if (!supabase) {
      toast.error('Supabase nao configurado.')
      return
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    if (error) {
      const message =
        error.message === 'Invalid login credentials'
          ? 'Credenciais invalidas para admin.'
          : error.message
      setErrorMessage(message)
      toast.error(message)
      return
    }

    const roleFromMeta = data.user.app_metadata.role ?? data.user.user_metadata.role
    if (roleFromMeta !== 'admin') {
      const profile = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle()
      if (profile.data?.role !== 'admin') {
        const message = 'Acesso negado. Conta sem permissao de administrador.'
        setErrorMessage(message)
        toast.error(message)
        await supabase.auth.signOut()
        return
      }
    }

    toast.success('Login admin realizado.')
    navigate('/admin')
  }

  return (
    <section className="mx-auto max-w-md rounded-3xl bg-white p-6">
      <h1 className="mb-4 text-2xl font-semibold">Login Admin</h1>
      <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div>
          <input placeholder="Email admin" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('email')} />
          {form.formState.errors.email && <p className="mt-1 text-xs text-rose-600">{form.formState.errors.email.message}</p>}
        </div>
        <div>
          <input type="password" placeholder="Senha" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('password')} />
          {form.formState.errors.password && <p className="mt-1 text-xs text-rose-600">{form.formState.errors.password.message}</p>}
        </div>
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {form.formState.isSubmitting ? 'Entrando...' : 'Entrar como admin'}
        </button>
        {errorMessage && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{errorMessage}</p>}
      </form>
    </section>
  )
}
