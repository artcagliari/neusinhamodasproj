import { z } from 'zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'

const schema = z.object({
  email: z.string().email('Email invalido'),
  password: z.string().min(6, 'Minimo de 6 caracteres'),
})

type FormData = z.infer<typeof schema>

export default function CustomerLoginPage() {
  const navigate = useNavigate()
  const form = useForm<FormData>({ resolver: zodResolver(schema), mode: 'onSubmit' })
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onSubmit = async (values: FormData) => {
    setErrorMessage(null)
    if (!supabase) {
      toast.error('Supabase nao configurado.')
      return
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    if (error) {
      const message =
        error.message === 'Invalid login credentials'
          ? 'Email ou senha invalidos. Se acabou de cadastrar, confirme o email antes de entrar.'
          : error.message.includes('Email not confirmed')
            ? 'Seu email ainda nao foi confirmado. Verifique sua caixa de entrada.'
            : error.message
      setErrorMessage(message)
      toast.error(message)
      return
    }
    toast.success('Login realizado com sucesso.')
    navigate('/')
  }

  return (
    <section className="mx-auto max-w-md rounded-3xl bg-white p-6">
      <h1 className="mb-4 text-2xl font-semibold">Login Cliente</h1>
      <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <div>
          <input placeholder="Email" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('email')} />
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
          {form.formState.isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>
        {errorMessage && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{errorMessage}</p>}
      </form>
      <p className="mt-4 text-sm text-zinc-600">
        Nao tem conta? <Link to="/cadastro-cliente" className="font-semibold text-zinc-900">Criar conta</Link>
      </p>
      <p className="mt-2 text-sm text-zinc-600">
        Acesso de equipe? <Link to="/login-admin" className="font-semibold text-zinc-900">Login admin</Link>
      </p>
    </section>
  )
}
