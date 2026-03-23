import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import toast from 'react-hot-toast'
import type { CartItem, Product, ProductColor, ProductSize } from '../../types/product'

interface CartState {
  items: CartItem[]
  isOpen: boolean
  open: () => void
  close: () => void
  remove: (id: string) => void
  updateQuantity: (id: string, quantity: number, product: Product) => void
  addItem: (product: Product, size: ProductSize, color: ProductColor, quantity?: number) => boolean
  clear: () => void
}

const stockBy = (product: Product, size: ProductSize, color: ProductColor) =>
  product.stock[`${size}/${color}`] ?? 0

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      remove: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
      clear: () => set({ items: [] }),
      updateQuantity: (id, quantity, product) => {
        if (quantity < 1) return
        const current = get().items.find((item) => item.id === id)
        if (!current) return
        const available = stockBy(product, current.size, current.color)
        if (quantity > available) {
          toast.error(`Estoque maximo: ${available}`)
          return
        }
        set({ items: get().items.map((item) => (item.id === id ? { ...item, quantity } : item)) })
      },
      addItem: (product, size, color, quantity = 1) => {
        const available = stockBy(product, size, color)
        if (available < 1) {
          toast.error('Sem estoque para esta variacao.')
          return false
        }
        const key = `${product.id}-${size}-${color}`
        const existing = get().items.find((item) => item.id === key)
        const nextQty = (existing?.quantity ?? 0) + quantity
        if (nextQty > available) {
          toast.error(`Maximo disponivel: ${available}`)
          return false
        }
        set({
          items: existing
            ? get().items.map((item) => (item.id === key ? { ...item, quantity: nextQty } : item))
            : [...get().items, { id: key, productId: product.id, size, color, quantity }],
        })
        toast.success('Produto adicionado ao carrinho')
        return true
      },
    }),
    {
      name: 'neusinha-cart',
      partialize: (state) => ({ items: state.items }),
    },
  ),
)
