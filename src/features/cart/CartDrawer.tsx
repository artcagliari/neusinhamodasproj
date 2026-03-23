import { Dialog, DialogPanel } from '@headlessui/react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchProduct } from '../../lib/api'
import { currency } from '../../lib/utils'
import { useCartStore } from './cart.store'

export function CartDrawer() {
  const { isOpen, close, items, remove } = useCartStore()
  const total = items.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <Dialog open={isOpen} onClose={close} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden />
      <div className="fixed inset-y-0 right-0 flex w-full max-w-md">
        <DialogPanel
          as={motion.div}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="flex w-full flex-col bg-white p-5 shadow-xl"
        >
          <h2 className="text-lg font-semibold">Seu carrinho ({total})</h2>
          <div className="mt-4 flex-1 space-y-3 overflow-auto">
            {items.length === 0 && <p className="text-sm text-zinc-500">Ainda sem produtos.</p>}
            {items.map((item) => (
              <CartRow key={item.id} itemId={item.id} productId={item.productId} quantity={item.quantity} remove={remove} />
            ))}
          </div>
          <Link to="/checkout" onClick={close} className="mt-4 rounded-full bg-zinc-900 px-4 py-3 text-center text-sm font-semibold text-white">
            Finalizar compra
          </Link>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

function CartRow({ itemId, productId, quantity, remove }: { itemId: string; productId: string; quantity: number; remove: (id: string) => void }) {
  const { data } = useQuery({ queryKey: ['product', productId], queryFn: () => fetchProduct(productId) })
  if (!data) return null
  return (
    <div className="flex items-center justify-between rounded-2xl border border-zinc-200 p-3">
      <div>
        <p className="text-sm font-medium">{data.name}</p>
        <p className="text-xs text-zinc-500">Qtd: {quantity}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold">{currency(data.salePrice * quantity)}</p>
        <button className="text-xs text-rose-500" onClick={() => remove(itemId)}>
          Remover
        </button>
      </div>
    </div>
  )
}
