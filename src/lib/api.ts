import type { CheckoutPayload, Product } from '../types/product'

export interface CatalogResponse {
  items: Product[]
  nextPage: number | null
}

export async function fetchCatalog(
  pageParam = 1,
  sort = 'popularidade',
  category?: string,
  search?: string,
  minPrice?: number,
  maxPrice?: number,
) {
  const params = new URLSearchParams({ page: String(pageParam), pageSize: '8', sort })
  if (category) params.set('category', category)
  if (search?.trim()) params.set('search', search.trim())
  if (typeof minPrice === 'number') params.set('minPrice', String(minPrice))
  if (typeof maxPrice === 'number') params.set('maxPrice', String(maxPrice))
  const response = await fetch(`/api/products?${params.toString()}`)
  if (!response.ok) throw new Error('Falha ao carregar catalogo')
  return (await response.json()) as CatalogResponse
}

export async function fetchProduct(id: string) {
  const response = await fetch(`/api/products/${id}`)
  if (!response.ok) throw new Error('Produto nao encontrado')
  return (await response.json()) as Product
}

export async function sendCheckout(payload: CheckoutPayload) {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error('Falha no checkout')
  return response.json() as Promise<{ ok: true; checkoutId: string }>
}
