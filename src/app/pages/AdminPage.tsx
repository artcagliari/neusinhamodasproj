import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FixedSizeList as List, type ListChildComponentProps } from 'react-window'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Seo } from '../../components/ui/Seo'
import type { Product } from '../../types/product'

const schema = z.object({
  name: z.string().min(2),
  originalPrice: z.preprocess((value) => Number(value), z.number().positive()),
  salePrice: z.preprocess((value) => Number(value), z.number().positive()),
  category: z.string().min(2),
  shortDescription: z.string().min(8),
})

type FormData = z.infer<typeof schema>
type Category = { id: string; name: string; slug: string }

const fetchAdminProducts = async (): Promise<Product[]> => {
  const response = await fetch('/api/admin/products')
  return response.json() as Promise<Product[]>
}
const fetchAdminCategories = async (): Promise<Category[]> => {
  const response = await fetch('/api/admin/categories')
  return response.json() as Promise<Category[]>
}

export default function AdminPage() {
  const queryClient = useQueryClient()
  const { data = [] } = useQuery({ queryKey: ['admin-products'], queryFn: fetchAdminProducts })
  const { data: categories = [] } = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories })
  const [ids, setIds] = useState<string[]>([])
  const [uploads, setUploads] = useState<File[]>([])
  const [categoryName, setCategoryName] = useState('')
  const form = useForm<FormData>({
    resolver: zodResolver(schema) as never,
    defaultValues: { category: 'vestidos' },
  })

  const createMutation = useMutation({
    mutationFn: async (payload: FormData) => {
      const body = {
        ...payload,
        id: crypto.randomUUID(),
        popularity: 70,
        isNew: true,
        images: uploads.length ? uploads.map((f) => URL.createObjectURL(f)) : ['/images/vestido-1-1.jpg', '/images/vestido-1-2.jpg', '/images/vestido-1-3.jpg', '/images/vestido-1-4.jpg', '/images/vestido-1-5.jpg'],
        stock: { '50/Preto': 3, '52/Preto': 4, '54/Nude': 2 },
      }
      return fetch('/api/admin/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
  })

  const reorderMutation = useMutation({
    mutationFn: async (productIds: string[]) => fetch('/api/admin/reorder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids: productIds }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
  })
  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      const slug = name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, '-')
      return fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug }),
      })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
  })
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => fetch(`/api/admin/categories/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-categories'] }),
  })

  const ordered = useMemo(() => (ids.length ? [...data].sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) : data), [data, ids])

  return (
    <section className="space-y-6">
      <Seo title="Admin" description="Painel administrativo para CRUD e estoque." />
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Dashboard Admin</h1>
        <Link to="/admin/pedidos" className="rounded-full bg-white px-4 py-2 text-sm font-medium ring-1 ring-zinc-200">
          Ver pedidos
        </Link>
      </div>
      <section className="rounded-2xl bg-white p-4">
        <h2 className="mb-3 text-lg font-semibold">Categorias</h2>
        <div className="mb-3 flex gap-2">
          <input
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            placeholder="Nova categoria (ex: Jaquetas)"
            className="w-full rounded-xl border border-zinc-200 p-2 text-sm"
          />
          <button
            className="rounded-xl bg-zinc-900 px-4 text-sm font-semibold text-white"
            onClick={() => {
              if (!categoryName.trim()) return
              createCategoryMutation.mutate(categoryName.trim())
              setCategoryName('')
            }}
          >
            Adicionar
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <span key={category.id} className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-3 py-1 text-xs">
              {category.name}
              <button className="text-rose-600" onClick={() => deleteCategoryMutation.mutate(category.id)}>x</button>
            </span>
          ))}
        </div>
      </section>
      <form onSubmit={form.handleSubmit((values) => createMutation.mutate(values))} className="grid gap-3 rounded-2xl bg-white p-4 md:grid-cols-2">
        <input placeholder="Nome" className="rounded-xl border border-zinc-200 p-2" {...form.register('name')} />
        <input placeholder="Preco original" type="number" className="rounded-xl border border-zinc-200 p-2" {...form.register('originalPrice')} />
        <input placeholder="Preco promocional" type="number" className="rounded-xl border border-zinc-200 p-2" {...form.register('salePrice')} />
        <select className="rounded-xl border border-zinc-200 p-2" {...form.register('category')}>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <textarea placeholder="Descricao curta" className="rounded-xl border border-zinc-200 p-2 md:col-span-2" {...form.register('shortDescription')} />
        <input type="file" multiple accept="image/*" className="md:col-span-2" onChange={(e) => setUploads(Array.from(e.target.files ?? []))} />
        <button className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white md:col-span-2">Salvar produto</button>
      </form>

      <div className="rounded-2xl bg-white p-3">
        <div className="mb-2 flex gap-2">
          <button className="rounded-full bg-zinc-100 px-3 py-1 text-xs" onClick={() => setIds(data.map((p) => p.id).reverse())}>Inverter ordem</button>
          <button className="rounded-full bg-zinc-900 px-3 py-1 text-xs text-white" onClick={() => reorderMutation.mutate(ids.length ? ids : data.map((p) => p.id))}>Aplicar reorder</button>
        </div>
        <List height={400} width={900} itemCount={ordered.length} itemSize={70} itemData={ordered}>
          {Row}
        </List>
      </div>
    </section>
  )
}

function Row({ index, style, data }: ListChildComponentProps<Product[]>) {
  const item = data[index]
  return (
    <div style={style} className="flex items-center justify-between border-b border-zinc-100 px-2">
      <p className="text-sm font-medium">{item.name}</p>
      <p className="text-xs text-zinc-500">{item.category}</p>
    </div>
  )
}
