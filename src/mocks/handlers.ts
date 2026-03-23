import { HttpResponse, http } from 'msw'
import { adminCategoriesDb, productsDb } from './data'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const handlers = [
  http.get('/api/products', async ({ request }) => {
    await wait(250)
    const url = new URL(request.url)
    const page = Number(url.searchParams.get('page') ?? '1')
    const pageSize = Number(url.searchParams.get('pageSize') ?? '8')
    const sort = url.searchParams.get('sort') ?? 'popularidade'
    const category = url.searchParams.get('category')
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase()
    const minPrice = Number(url.searchParams.get('minPrice') ?? '0')
    const maxPrice = Number(url.searchParams.get('maxPrice') ?? '999999')
    let data = [...productsDb]

    if (category) data = data.filter((item) => item.category === category)
    if (search) {
      data = data.filter(
        (item) =>
          item.name.toLowerCase().includes(search) ||
          item.shortDescription.toLowerCase().includes(search),
      )
    }
    data = data.filter((item) => item.salePrice >= minPrice && item.salePrice <= maxPrice)
    if (sort === 'preco') data.sort((a, b) => a.salePrice - b.salePrice)
    if (sort === 'novidades') data.sort((a, b) => Number(b.isNew) - Number(a.isNew))
    if (sort === 'popularidade') data.sort((a, b) => b.popularity - a.popularity)

    const start = (page - 1) * pageSize
    const paged = data.slice(start, start + pageSize)
    return HttpResponse.json({ items: paged, nextPage: start + pageSize < data.length ? page + 1 : null })
  }),

  http.get('/api/products/:id', async ({ params }) => {
    await wait(220)
    const product = productsDb.find((item) => item.id === params.id)
    if (!product) return HttpResponse.json({ message: 'Produto nao encontrado' }, { status: 404 })
    return HttpResponse.json(product)
  }),

  http.get('/api/admin/products', () => HttpResponse.json(productsDb)),
  http.get('/api/admin/categories', () => HttpResponse.json(adminCategoriesDb)),
  http.post('/api/admin/categories', async ({ request }) => {
    const body = (await request.json()) as { name: string; slug: string }
    const category = { id: crypto.randomUUID(), name: body.name, slug: body.slug }
    adminCategoriesDb.push(category)
    return HttpResponse.json(category, { status: 201 })
  }),
  http.delete('/api/admin/categories/:id', ({ params }) => {
    const idx = adminCategoriesDb.findIndex((c) => c.id === params.id)
    if (idx >= 0) adminCategoriesDb.splice(idx, 1)
    return HttpResponse.json({ ok: true })
  }),
  http.post('/api/admin/products', async ({ request }) => {
    const body = (await request.json()) as (typeof productsDb)[number]
    productsDb.push(body)
    return HttpResponse.json(body, { status: 201 })
  }),
  http.put('/api/admin/products/:id', async ({ params, request }) => {
    const idx = productsDb.findIndex((p) => p.id === params.id)
    if (idx < 0) return HttpResponse.json({ message: 'Nao encontrado' }, { status: 404 })
    const payload = (await request.json()) as Partial<(typeof productsDb)[number]>
    productsDb[idx] = { ...productsDb[idx], ...payload }
    return HttpResponse.json(productsDb[idx])
  }),
  http.delete('/api/admin/products/:id', ({ params }) => {
    const idx = productsDb.findIndex((p) => p.id === params.id)
    if (idx >= 0) productsDb.splice(idx, 1)
    return HttpResponse.json({ ok: true })
  }),
  http.post('/api/admin/reorder', async ({ request }) => {
    const { ids } = (await request.json()) as { ids: string[] }
    productsDb.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
    return HttpResponse.json({ ok: true })
  }),
  http.post('/api/checkout', async () => {
    await wait(500)
    return HttpResponse.json({ ok: true, checkoutId: crypto.randomUUID() })
  }),
]
