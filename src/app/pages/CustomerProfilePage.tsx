import { z } from 'zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../features/auth/auth.context'
import { Seo } from '../../components/ui/Seo'
import { currency } from '../../lib/utils'

const schema = z.object({
  fullName: z.string().min(2, 'Nome obrigatorio'),
  phone: z.string().min(10, 'Telefone invalido'),
  cpf: z.string().min(11, 'CPF invalido'),
  cep: z.string().min(8, 'CEP invalido'),
  street: z.string().min(2, 'Rua obrigatoria'),
  number: z.string().min(1, 'Numero obrigatorio'),
  complement: z.string().optional(),
  neighborhood: z.string().min(2, 'Bairro obrigatorio'),
  city: z.string().min(2, 'Cidade obrigatoria'),
  state: z.string().min(2, 'Estado obrigatorio'),
})

type FormData = z.infer<typeof schema>

interface OrderRow {
  id: string
  order_number: string
  status: string
  total: number
  created_at: string
}

async function lookupCep(rawCep: string) {
  const cep = rawCep.replace(/\D/g, '')
  if (cep.length !== 8) throw new Error('CEP invalido.')
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
  if (!response.ok) throw new Error('Falha ao buscar CEP.')
  const data = (await response.json()) as {
    erro?: boolean
    logradouro?: string
    bairro?: string
    localidade?: string
    uf?: string
  }
  if (data.erro) throw new Error('CEP nao encontrado.')
  return data
}

export default function CustomerProfilePage() {
  const { user } = useAuth()
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const profileQuery = useQuery({
    queryKey: ['profile-full', user?.id],
    enabled: Boolean(user?.id && supabase),
    queryFn: async () => {
      if (!supabase || !user) return null
      const [{ data: profile }, { data: customer }, { data: address }] = await Promise.all([
        supabase.from('profiles').select('full_name, phone').eq('id', user.id).maybeSingle(),
        supabase.from('customers').select('cpf').eq('profile_id', user.id).maybeSingle(),
        supabase
          .from('addresses')
          .select('zip_code, street, number, complement, neighborhood, city, state')
          .eq('profile_id', user.id)
          .order('is_default', { ascending: false })
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ])

      return { profile, customer, address }
    },
  })

  const ordersQuery = useQuery({
    queryKey: ['customer-orders-profile', user?.id],
    enabled: Boolean(user?.id && supabase),
    queryFn: async () => {
      if (!supabase || !user) return []
      const { data, error } = await supabase
        .from('orders')
        .select('id, order_number, status, total, created_at')
        .eq('profile_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as OrderRow[]
    },
  })

  useEffect(() => {
    const loaded = profileQuery.data
    if (!loaded) return
    form.reset({
      fullName: loaded.profile?.full_name ?? '',
      phone: loaded.profile?.phone ?? '',
      cpf: loaded.customer?.cpf ?? '',
      cep: loaded.address?.zip_code ?? '',
      street: loaded.address?.street ?? '',
      number: loaded.address?.number ?? '',
      complement: loaded.address?.complement ?? '',
      neighborhood: loaded.address?.neighborhood ?? '',
      city: loaded.address?.city ?? '',
      state: loaded.address?.state ?? '',
    })
  }, [profileQuery.data, form])

  const fillFromCep = async () => {
    try {
      const cepData = await lookupCep(form.getValues('cep'))
      form.setValue('street', cepData.logradouro ?? '')
      form.setValue('neighborhood', cepData.bairro ?? '')
      form.setValue('city', cepData.localidade ?? '')
      form.setValue('state', cepData.uf ?? '')
      toast.success('Endereco preenchido pelo CEP.')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  const onSubmit = async (values: FormData) => {
    if (!supabase || !user) return

    const { error: profileError } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: values.fullName,
      phone: values.phone,
    })
    if (profileError) {
      toast.error(profileError.message)
      return
    }

    const { error: customerError } = await supabase.from('customers').upsert({
      profile_id: user.id,
      cpf: values.cpf.replace(/\D/g, ''),
    })
    if (customerError) {
      toast.error(customerError.message)
      return
    }

    const { error: addressError } = await supabase.from('addresses').upsert({
      profile_id: user.id,
      label: 'Principal',
      recipient_name: values.fullName,
      phone: values.phone,
      zip_code: values.cep.replace(/\D/g, ''),
      street: values.street,
      number: values.number,
      complement: values.complement || null,
      neighborhood: values.neighborhood,
      city: values.city,
      state: values.state,
      is_default: true,
    })
    if (addressError) {
      toast.error(addressError.message)
      return
    }

    toast.success('Perfil salvo com sucesso.')
    await profileQuery.refetch()
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <Seo title="Perfil" description="Perfil da cliente com cadastro e pedidos." />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Meu perfil</h1>
        <Link to="/checkout" className="rounded-full bg-white px-4 py-2 text-sm font-medium ring-1 ring-zinc-200">
          Ir para checkout
        </Link>
      </div>
      <form className="grid gap-3 rounded-3xl bg-white p-6 md:grid-cols-2" onSubmit={form.handleSubmit(onSubmit)}>
        <input className="rounded-xl border border-zinc-200 p-3 md:col-span-2" placeholder="Nome completo" {...form.register('fullName')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="Telefone" {...form.register('phone')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="CPF" {...form.register('cpf')} />
        <div className="md:col-span-2">
          <div className="flex gap-2">
            <input className="w-full rounded-xl border border-zinc-200 p-3" placeholder="CEP" {...form.register('cep')} />
            <button type="button" className="rounded-xl bg-zinc-100 px-4 text-sm font-medium" onClick={() => void fillFromCep()}>
              Buscar CEP
            </button>
          </div>
        </div>
        <input className="rounded-xl border border-zinc-200 p-3 md:col-span-2" placeholder="Rua" {...form.register('street')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="Numero" {...form.register('number')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="Complemento" {...form.register('complement')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="Bairro" {...form.register('neighborhood')} />
        <input className="rounded-xl border border-zinc-200 p-3" placeholder="Cidade" {...form.register('city')} />
        <input className="rounded-xl border border-zinc-200 p-3 md:col-span-2" placeholder="Estado (UF)" {...form.register('state')} />
        <button className="rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white md:col-span-2">
          Salvar cadastro
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Meus pedidos</h2>
        {ordersQuery.data?.length ? (
          ordersQuery.data.map((order) => (
            <article key={order.id} className="rounded-2xl bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{order.order_number}</p>
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs">{order.status}</span>
              </div>
              <p className="mt-2 text-sm text-zinc-600">{new Date(order.created_at).toLocaleString('pt-BR')}</p>
              <p className="mt-1 text-sm font-medium">{currency(order.total)}</p>
            </article>
          ))
        ) : (
          <p className="rounded-2xl bg-white p-4 text-sm text-zinc-600">Voce ainda nao possui pedidos.</p>
        )}
      </section>
    </section>
  )
}
