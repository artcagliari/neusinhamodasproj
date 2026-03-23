import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchProduct } from '../../lib/api'
import { currency } from '../../lib/utils'
import { useCartStore } from '../../features/cart/cart.store'
import type { ProductColor, ProductSize } from '../../types/product'
import { Seo } from '../../components/ui/Seo'

const sizes: ProductSize[] = [44, 46, 48, 50, 52, 54, 56, 58, 60]
const colors: ProductColor[] = ['Preto', 'Nude', 'Off White', 'Rosé', 'Verde Oliva', 'Azul Marinho']

export default function ProductPage() {
  const { id = '' } = useParams()
  const { data } = useQuery({ queryKey: ['product', id], queryFn: () => fetchProduct(id) })
  const addItem = useCartStore((state) => state.addItem)
  const [selectedImage, setSelectedImage] = useState(0)
  const [size, setSize] = useState<ProductSize>(50)
  const [color, setColor] = useState<ProductColor>('Preto')

  const stock = useMemo(() => (data ? data.stock[`${size}/${color}`] ?? 0 : 0), [data, size, color])
  if (!data) return <p>Carregando produto...</p>

  return (
    <article className="grid gap-8 md:grid-cols-2">
      <Seo
        title={data.name}
        description={data.shortDescription}
        jsonLd={{ '@context': 'https://schema.org', '@type': 'Product', name: data.name, description: data.shortDescription, offers: { '@type': 'Offer', price: data.salePrice, priceCurrency: 'BRL' } }}
      />
      <section className="space-y-3">
        <img
          src={data.images[selectedImage]}
          alt={data.name}
          onError={(event) => {
            event.currentTarget.src = '/images/fallback.svg'
          }}
          className="aspect-[4/5] w-full rounded-3xl bg-white object-cover"
        />
        <div className="grid grid-cols-5 gap-2">
          {data.images.map((img, index) => (
            <button key={img} onClick={() => setSelectedImage(index)} className={`overflow-hidden rounded-xl ${selectedImage === index ? 'ring-2 ring-rose-300' : ''}`}>
              <img
                src={img}
                alt=""
                onError={(event) => {
                  event.currentTarget.src = '/images/fallback.svg'
                }}
                className="aspect-square w-full object-cover"
              />
            </button>
          ))}
        </div>
      </section>
      <section className="space-y-4">
        <h1 className="text-3xl font-semibold text-zinc-900">{data.name}</h1>
        <p className="text-zinc-600">{data.shortDescription}</p>
        <div className="flex items-center gap-3">
          <span className="text-sm text-zinc-400 line-through">{currency(data.originalPrice)}</span>
          <span className="text-2xl font-semibold">{currency(data.salePrice)}</span>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Tamanho</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button key={s} onClick={() => setSize(s)} className={`rounded-full px-3 py-1 text-sm ring-1 ${size === s ? 'bg-zinc-900 text-white ring-zinc-900' : 'bg-white ring-zinc-200'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">Cor</p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button key={c} onClick={() => setColor(c)} className={`rounded-full px-3 py-1 text-sm ring-1 ${color === c ? 'bg-zinc-900 text-white ring-zinc-900' : 'bg-white ring-zinc-200'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <p className={`inline-flex rounded-full px-3 py-1 text-sm ${stock <= 2 ? 'bg-red-100 text-red-700' : stock <= 4 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
          {size}/{color}: {stock} unidades
        </p>
        <button className="w-full rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50" disabled={stock < 1} onClick={() => addItem(data, size, color)}>
          Adicionar ao carrinho
        </button>
        <div className="rounded-2xl bg-white p-4 text-sm text-zinc-600">
          <p className="font-medium text-zinc-800">Tabela de medidas (cm)</p>
          <p>44: busto 106 | 50: busto 118 | 56: busto 130 | 60: busto 138</p>
        </div>
      </section>
    </article>
  )
}
