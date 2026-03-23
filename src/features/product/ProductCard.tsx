import { memo } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { currency } from '../../lib/utils'
import type { Product } from '../../types/product'

const badgeClass = (value: number) => {
  if (value <= 2) return 'bg-red-100 text-red-700'
  if (value <= 4) return 'bg-amber-100 text-amber-700'
  return 'bg-emerald-100 text-emerald-700'
}

export const ProductCard = memo(({ product }: { product: Product }) => {
  const firstStock = Object.entries(product.stock)[0]
  const stockLabel = firstStock ? `${firstStock[0]}: ${firstStock[1]} unidades` : 'Sem estoque'
  return (
    <motion.article whileHover={{ y: -4 }} className="overflow-hidden rounded-3xl bg-white shadow-sm">
      <Link to={`/produto/${product.id}`} className="block">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.src = '/images/fallback.svg'
          }}
          className="aspect-[4/5] w-full bg-zinc-100 object-cover"
        />
      </Link>
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-900">{product.name}</h3>
          <Heart size={16} className="text-zinc-400" />
        </div>
        <p className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${badgeClass(firstStock?.[1] ?? 0)}`}>{stockLabel}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-400 line-through">{currency(product.originalPrice)}</span>
          <span className="font-semibold text-zinc-900">{currency(product.salePrice)}</span>
        </div>
      </div>
    </motion.article>
  )
})
