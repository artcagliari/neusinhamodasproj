import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { useMutation } from '@tanstack/react-query'
import { Seo } from '../../components/ui/Seo'
import { useCartStore } from '../../features/cart/cart.store'
import { useAuth } from '../../features/auth/auth.context'
import { createOrderFromCheckout } from '../../lib/orders'

const schema = z.object({
  name: z.string().min(2, 'Nome obrigatorio'),
  email: z.string().email('Email invalido'),
  phone: z.string().min(10, 'Telefone invalido'),
  deliveryMode: z.enum(['entrega', 'retirada']),
  address: z.string().optional(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export default function CheckoutPage() {
  const clear = useCartStore((state) => state.clear)
  const items = useCartStore((state) => state.items)
  const { user } = useAuth()
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { deliveryMode: 'entrega' },
  })

  const mutation = useMutation({
    mutationFn: async (payload: FormData) => {
      if (!user) throw new Error('Usuario nao autenticado.')
      return createOrderFromCheckout({
        profileId: user.id,
        payload,
        cartItems: items,
      })
    },
    onSuccess: (data) => {
      clear()
      toast.success(`Pedido enviado: ${data.checkoutId}`)
      window.open('https://wa.me/5500000000000?text=Quero%20finalizar%20meu%20pedido%20Neusinha%20Modas', '_blank')
    },
    onError: (error) => {
      toast.error((error as Error).message)
    },
  })

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <Seo title="Checkout" description="Checkout fluido e seguro da Neusinha Modas." />
      <h1 className="text-3xl font-semibold">Checkout em etapas</h1>
      <form className="space-y-4 rounded-3xl bg-white p-6" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
        <label className="block text-sm">
          Nome completo
          <input className="mt-1 w-full rounded-xl border border-zinc-200 p-2" {...form.register('name')} />
        </label>
        <label className="block text-sm">
          Email
          <input className="mt-1 w-full rounded-xl border border-zinc-200 p-2" {...form.register('email')} />
        </label>
        <label className="block text-sm">
          Telefone
          <input className="mt-1 w-full rounded-xl border border-zinc-200 p-2" {...form.register('phone')} />
        </label>
        <fieldset className="block text-sm">
          <legend>Entrega ou retirada</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="cursor-pointer rounded-xl border border-zinc-200 p-3">
              <input type="radio" value="entrega" {...form.register('deliveryMode')} />
              <span className="ml-2">Entrega</span>
            </label>
            <label className="cursor-pointer rounded-xl border border-zinc-200 p-3">
              <input type="radio" value="retirada" {...form.register('deliveryMode')} />
              <span className="ml-2">Retirada na loja</span>
            </label>
          </div>
        </fieldset>
        <label className="block text-sm">
          Endereco
          <input className="mt-1 w-full rounded-xl border border-zinc-200 p-2" {...form.register('address')} />
        </label>
        <button type="submit" className="w-full rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white">
          Confirmar pedido
        </button>
      </form>
    </section>
  )
}
