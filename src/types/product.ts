export type ProductCategory =
  | 'vestidos'
  | 'calcas'
  | 'blusas'
  | 'conjuntos'
  | 'saias'
  | 'casual'

export type ProductSize = 44 | 46 | 48 | 50 | 52 | 54 | 56 | 58 | 60

export type ProductColor =
  | 'Preto'
  | 'Nude'
  | 'Off White'
  | 'Rosé'
  | 'Verde Oliva'
  | 'Azul Marinho'

export type StockMap = Record<`${ProductSize}/${ProductColor}`, number>

export interface Product {
  id: string
  name: string
  originalPrice: number
  salePrice: number
  category: ProductCategory
  shortDescription: string
  images: string[]
  popularity: number
  isNew: boolean
  stock: StockMap
}

export interface CartItem {
  id: string
  productId: string
  size: ProductSize
  color: ProductColor
  quantity: number
}

export interface CheckoutPayload {
  name: string
  email: string
  phone: string
  deliveryMode: 'entrega' | 'retirada'
  address?: string
  notes?: string
}
