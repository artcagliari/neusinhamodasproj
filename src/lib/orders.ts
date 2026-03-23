import { fetchProduct } from './api'
import { supabase } from './supabase'
import type { CartItem, CheckoutPayload } from '../types/product'

export async function createOrderFromCheckout(params: {
  profileId: string
  payload: CheckoutPayload
  cartItems: CartItem[]
}) {
  const { profileId, payload, cartItems } = params
  if (!supabase) throw new Error('Supabase nao configurado.')
  if (!cartItems.length) throw new Error('Carrinho vazio.')

  const products = await Promise.all(
    [...new Set(cartItems.map((item) => item.productId))].map(async (productId) => ({
      productId,
      product: await fetchProduct(productId),
    })),
  )

  const productMap = new Map(products.map((entry) => [entry.productId, entry.product]))
  const subtotal = cartItems.reduce((acc, item) => {
    const product = productMap.get(item.productId)
    return acc + (product?.salePrice ?? 0) * item.quantity
  }, 0)

  const orderNumber = `NM-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`

  const { data: address } = await supabase
    .from('addresses')
    .select('id')
    .eq('profile_id', profileId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      profile_id: profileId,
      order_number: orderNumber,
      status: 'pending_payment',
      subtotal,
      total: subtotal,
      notes: payload.notes ?? null,
      delivery_mode: payload.deliveryMode,
      address_id: address?.id ?? null,
    })
    .select('id, order_number')
    .single()

  if (orderError || !order) {
    throw new Error(orderError?.message ?? 'Falha ao criar pedido.')
  }

  const itemRows = cartItems.map((item) => {
    const product = productMap.get(item.productId)
    const unitPrice = product?.salePrice ?? 0
    return {
      order_id: order.id,
      product_id: item.productId,
      product_name: product?.name ?? 'Produto',
      size: item.size,
      color: item.color,
      unit_price: unitPrice,
      quantity: item.quantity,
      line_total: unitPrice * item.quantity,
    }
  })

  const { error: itemsError } = await supabase.from('order_items').insert(itemRows)
  if (itemsError) throw new Error(itemsError.message)

  await supabase.from('payments').insert({
    order_id: order.id,
    provider: 'manual',
    amount: subtotal,
    status: 'pending',
  })

  return { ok: true, checkoutId: order.order_number }
}
