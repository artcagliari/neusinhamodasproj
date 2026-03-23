import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabase'
import { currency } from '../../lib/utils'
import { Seo } from '../../components/ui/Seo'

interface AdminOrder {
  id: string
  order_number: string
  status: string
  total: number
  created_at: string
}

const statuses = [
  'pending_payment',
  'paid',
  'preparing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'refunded',
]

export default function AdminOrdersPage() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['admin-orders'],
    queryFn: async () => {
      if (!supabase) return []
      const { data, error } = await supabase
        .from('orders')
        .select('id, order_number, status, total, created_at')
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as AdminOrder[]
    },
  })

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      if (!supabase) return
      const { error } = await supabase.from('orders').update({ status }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
      toast.success('Status do pedido atualizado.')
    },
  })

  return (
    <section className="space-y-4">
      <Seo title="Pedidos Admin" description="Gestao de pedidos do e-commerce." />
      <h1 className="text-3xl font-semibold">Pedidos (Admin)</h1>
      <div className="space-y-3">
        {query.data?.map((order) => (
          <article key={order.id} className="rounded-2xl bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{order.order_number}</p>
                <p className="text-sm text-zinc-500">{new Date(order.created_at).toLocaleString('pt-BR')}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{currency(order.total)}</span>
                <select
                  className="rounded-lg border border-zinc-200 p-2 text-sm"
                  value={order.status}
                  onChange={(event) => updateStatus.mutate({ id: order.id, status: event.target.value })}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
