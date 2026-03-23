import { Dialog, DialogPanel } from '@headlessui/react'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { fetchCatalog } from '../../lib/api'
import { ProductCard } from '../../features/product/ProductCard'
import { categoryLabel } from '../../mocks/data'
import { Seo } from '../../components/ui/Seo'

export default function CatalogPage() {
  const [sort, setSort] = useState('popularidade')
  const [category, setCategory] = useState<string | undefined>()
  const [search, setSearch] = useState('')
  const [minPrice, setMinPrice] = useState<number | undefined>()
  const [maxPrice, setMaxPrice] = useState<number | undefined>()
  const [openFilters, setOpenFilters] = useState(false)
  const triggerRef = useRef<HTMLDivElement | null>(null)

  const query = useInfiniteQuery({
    queryKey: ['catalog', sort, category, search, minPrice, maxPrice],
    queryFn: ({ pageParam }) => fetchCatalog(pageParam, sort, category, search, minPrice, maxPrice),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => lastPage.nextPage,
  })

  useEffect(() => {
    const node = triggerRef.current
    if (!node) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage()
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [query])

  const products = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data])

  return (
    <div className="space-y-6">
      <Seo title="Catalogo" description="Catalogo de moda plus size com filtros e ordenacao." />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Catalogo premium</h1>
        <button className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm md:hidden" onClick={() => setOpenFilters(true)}>
          <SlidersHorizontal size={16} /> Filtros
        </button>
      </div>

      <input
        className="w-full rounded-2xl border border-zinc-200 bg-white p-3 text-sm"
        placeholder="Pesquisar por nome ou descricao..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="hidden space-y-3 rounded-2xl bg-white p-4 md:block">
          <FilterBox
            category={category}
            setCategory={setCategory}
            sort={sort}
            setSort={setSort}
            minPrice={minPrice}
            setMinPrice={setMinPrice}
            maxPrice={maxPrice}
            setMaxPrice={setMaxPrice}
          />
        </aside>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      </div>
      <div ref={triggerRef} className="h-6" />
      {query.isFetchingNextPage && <p className="text-center text-sm text-zinc-500">Carregando mais...</p>}

      <Dialog open={openFilters} onClose={setOpenFilters} className="relative z-50 md:hidden">
        <div className="fixed inset-0 bg-black/30" aria-hidden />
        <div className="fixed inset-y-0 right-0 w-full max-w-xs">
          <DialogPanel className="h-full bg-white p-4">
            <button onClick={() => setOpenFilters(false)} className="mb-3 rounded-full p-2 hover:bg-zinc-100" aria-label="Fechar filtros"><X size={16} /></button>
            <FilterBox
              category={category}
              setCategory={setCategory}
              sort={sort}
              setSort={setSort}
              minPrice={minPrice}
              setMinPrice={setMinPrice}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
            />
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  )
}

function FilterBox({
  category,
  setCategory,
  sort,
  setSort,
  minPrice,
  setMinPrice,
  maxPrice,
  setMaxPrice,
}: {
  category?: string
  setCategory: (value?: string) => void
  sort: string
  setSort: (value: string) => void
  minPrice?: number
  setMinPrice: (value?: number) => void
  maxPrice?: number
  setMaxPrice: (value?: number) => void
}) {
  return (
    <>
      <div>
        <p className="mb-2 text-xs uppercase tracking-[0.2em] text-zinc-500">Categoria</p>
        <div className="space-y-2">
          <button className="block text-sm" onClick={() => setCategory(undefined)}>Todas</button>
          {Object.entries(categoryLabel).map(([value, label]) => (
            <button key={value} className={`block text-sm ${category === value ? 'font-semibold' : ''}`} onClick={() => setCategory(value)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5">
        <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-zinc-500">Ordenar por</label>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="w-full rounded-xl border border-zinc-200 p-2 text-sm">
          <option value="popularidade">Popularidade</option>
          <option value="preco">Preco</option>
          <option value="novidades">Novidades</option>
        </select>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-zinc-500">Preco min</label>
          <input
            type="number"
            value={minPrice ?? ''}
            onChange={(event) => setMinPrice(event.target.value ? Number(event.target.value) : undefined)}
            className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-2 block text-xs uppercase tracking-[0.2em] text-zinc-500">Preco max</label>
          <input
            type="number"
            value={maxPrice ?? ''}
            onChange={(event) => setMaxPrice(event.target.value ? Number(event.target.value) : undefined)}
            className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          />
        </div>
      </div>
      <button
        className="mt-4 w-full rounded-xl bg-zinc-100 p-2 text-sm font-medium"
        onClick={() => {
          setCategory(undefined)
          setMinPrice(undefined)
          setMaxPrice(undefined)
        }}
      >
        Limpar filtros
      </button>
    </>
  )
}
