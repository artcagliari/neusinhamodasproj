import { z } from 'zod'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'

const schema = z
  .object({
    name: z.string().min(2, 'Nome obrigatorio'),
    email: z.string().email('Email invalido'),
    password: z.string().min(6, 'Minimo de 6 caracteres'),
    confirmPassword: z.string().min(6, 'Confirme a senha'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'As senhas precisam ser iguais.',
  })

type FormData = z.infer<typeof schema>

export default function CustomerSignupPage() {
  const navigate = useNavigate()
  const form = useForm<FormData>({ resolver: zodResolver(schema) })
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)

  const mailProviderLink = useMemo(() => {
    if (!confirmationEmail) return null
    const domain = confirmationEmail.split('@')[1]?.toLowerCase() ?? ''
    if (domain.includes('gmail.com')) return 'https://mail.google.com/'
    if (domain.includes('outlook.com') || domain.includes('hotmail.com') || domain.includes('live.com')) {
      return 'https://outlook.live.com/mail/'
    }
    if (domain.includes('yahoo.com')) return 'https://mail.yahoo.com/'
    if (domain.includes('icloud.com') || domain.includes('me.com')) return 'https://www.icloud.com/mail'
    return null
  }, [confirmationEmail])

  const onSubmit = async (values: FormData) => {
    if (!supabase) {
      toast.error('Supabase nao configurado.')
      return
    }
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { name: values.name, role: 'customer' },
      },
    })
    if (error) {
      toast.error(error.message)
      return
    }

    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: values.name,
        role: 'customer',
      })
    }

    toast.success('Conta criada. Verifique seu email para confirmar.')
    setConfirmationEmail(values.email)
  }

  return (
    <section className="mx-auto max-w-md rounded-3xl bg-white p-6">
      <h1 className="mb-4 text-2xl font-semibold">Cadastro Cliente</h1>
      <form className="space-y-3" onSubmit={form.handleSubmit(onSubmit)}>
        <input placeholder="Nome completo" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('name')} />
        <input placeholder="Email" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('email')} />
        <input type="password" placeholder="Senha" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('password')} />
        <input type="password" placeholder="Confirmar senha" className="w-full rounded-xl border border-zinc-200 p-3" {...form.register('confirmPassword')} />
        <button className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white">Criar conta</button>
      </form>
      {confirmationEmail && (
        <div className="mt-4 space-y-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
          <p>
            Cadastro criado! Para entrar, confirme o email enviado para <strong>{confirmationEmail}</strong>.
          </p>
          <div className="flex flex-wrap gap-2">
            {mailProviderLink && (
              <a
                href={mailProviderLink}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-emerald-700 px-4 py-2 font-semibold text-white"
              >
                Abrir caixa de entrada
              </a>
            )}
            <button
              className="rounded-full bg-white px-4 py-2 font-semibold text-emerald-900 ring-1 ring-emerald-200"
              onClick={() => navigate('/login-cliente')}
            >
              Ir para login
            </button>
          </div>
        </div>
      )}
      <p className="mt-4 text-sm text-zinc-600">
        Ja tem conta? <Link to="/login-cliente" className="font-semibold text-zinc-900">Entrar</Link>
      </p>
    </section>
  )
}
