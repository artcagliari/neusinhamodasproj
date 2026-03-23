import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../features/auth/auth.context'
import { currency } from '../../lib/utils'
import { Seo } from '../../components/ui/Seo'

interface OrderRow {
  id: string
  order_number: string
  status: string
  total: number
  created_at: string
}

export default function CustomerOrdersPage() {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: ['customer-orders', user?.id],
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
    enabled: Boolean(user?.id),
  })

  return (
    <section className="space-y-4">
      <Seo title="Meus Pedidos" description="Acompanhamento de pedidos da cliente." />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Meus pedidos</h1>
        <Link to="/cadastro" className="rounded-full bg-white px-4 py-2 text-sm font-medium ring-1 ring-zinc-200">
          Cadastro
        </Link>
      </div>
      <div className="space-y-3">
        {query.data?.length ? (
          query.data.map((order) => (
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
          <p className="rounded-2xl bg-white p-4 text-sm text-zinc-600">Nenhum pedido encontrado ainda.</p>
        )}
      </div>
    </section>
  )
}
