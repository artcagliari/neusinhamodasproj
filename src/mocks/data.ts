import type { Product, ProductCategory, ProductColor, ProductSize, StockMap } from '../types/product'

const sizes: ProductSize[] = [44, 46, 48, 50, 52, 54, 56, 58, 60]
const colors: ProductColor[] = ['Preto', 'Nude', 'Off White', 'Rosé', 'Verde Oliva', 'Azul Marinho']

const createStock = (seed: number): StockMap => {
  const stock = {} as StockMap
  sizes.forEach((size, sIndex) => {
    colors.slice(0, 3).forEach((color, cIndex) => {
      stock[`${size}/${color}`] = Math.max(0, (seed + sIndex + cIndex) % 7)
    })
  })
  return stock
}

const productsSeed: Array<Omit<Product, 'stock'>> = [
  { id: 'p1', name: 'Vestido Aurora Drapeado', originalPrice: 459.9, salePrice: 379.9, category: 'vestidos', shortDescription: 'Modelagem midi com caimento elegante e toque acetinado.', images: ['/images/vestido-1-1.jpg', '/images/vestido-1-2.jpg', '/images/vestido-1-3.jpg', '/images/vestido-1-4.jpg', '/images/vestido-1-5.jpg'], popularity: 96, isNew: true },
  { id: 'p2', name: 'Vestido Serena Linho Premium', originalPrice: 429.9, salePrice: 349.9, category: 'vestidos', shortDescription: 'Linho leve com cintura marcada e movimento fluido.', images: ['/images/vestido-2-1.jpg', '/images/vestido-2-2.jpg', '/images/vestido-2-3.jpg', '/images/vestido-2-4.jpg', '/images/vestido-2-5.jpg'], popularity: 91, isNew: false },
  { id: 'p3', name: 'Calca Palazzo Verona', originalPrice: 299.9, salePrice: 249.9, category: 'calcas', shortDescription: 'Alfaiataria ampla com conforto e imponencia.', images: ['/images/calca-1-1.jpg', '/images/calca-1-2.jpg', '/images/calca-1-3.jpg', '/images/calca-1-4.jpg', '/images/calca-1-5.jpg'], popularity: 88, isNew: true },
  { id: 'p4', name: 'Calca Alfaiataria Milano', originalPrice: 319.9, salePrice: 269.9, category: 'calcas', shortDescription: 'Recorte moderno e tecido estruturado premium.', images: ['/images/calca-2-1.jpg', '/images/calca-2-2.jpg', '/images/calca-2-3.jpg', '/images/calca-2-4.jpg', '/images/calca-2-5.jpg'], popularity: 84, isNew: false },
  { id: 'p5', name: 'Blusa Seda Lumiere', originalPrice: 219.9, salePrice: 179.9, category: 'blusas', shortDescription: 'Decote elegante e manga ampla para composicoes sofisticadas.', images: ['/images/blusa-1-1.jpg', '/images/blusa-1-2.jpg', '/images/blusa-1-3.jpg', '/images/blusa-1-4.jpg', '/images/blusa-1-5.jpg'], popularity: 82, isNew: true },
  { id: 'p6', name: 'Blusa Soft Rosé', originalPrice: 189.9, salePrice: 159.9, category: 'blusas', shortDescription: 'Textura macia com toque feminino e acabamento impecavel.', images: ['/images/blusa-2-1.jpg', '/images/blusa-2-2.jpg', '/images/blusa-2-3.jpg', '/images/blusa-2-4.jpg', '/images/blusa-2-5.jpg'], popularity: 79, isNew: false },
  { id: 'p7', name: 'Conjunto Riviera Elegance', originalPrice: 539.9, salePrice: 469.9, category: 'conjuntos', shortDescription: 'Conjunto premium para eventos e office look refinado.', images: ['/images/conjunto-1-1.jpg', '/images/conjunto-1-2.jpg', '/images/conjunto-1-3.jpg', '/images/conjunto-1-4.jpg', '/images/conjunto-1-5.jpg'], popularity: 95, isNew: true },
  { id: 'p8', name: 'Conjunto Minimal Chic', originalPrice: 499.9, salePrice: 419.9, category: 'conjuntos', shortDescription: 'Linhas minimalistas com modelagem que valoriza silhueta.', images: ['/images/conjunto-2-1.jpg', '/images/conjunto-2-2.jpg', '/images/conjunto-2-3.jpg', '/images/conjunto-2-4.jpg', '/images/conjunto-2-5.jpg'], popularity: 90, isNew: false },
  { id: 'p9', name: 'Saia Midi Imperial', originalPrice: 259.9, salePrice: 219.9, category: 'saias', shortDescription: 'Saia plissada com brilho discreto e movimento nobre.', images: ['/images/saia-1-1.jpg', '/images/saia-1-2.jpg', '/images/saia-1-3.jpg', '/images/saia-1-4.jpg', '/images/saia-1-5.jpg'], popularity: 86, isNew: true },
  { id: 'p10', name: 'Saia Envelope Harmony', originalPrice: 239.9, salePrice: 199.9, category: 'saias', shortDescription: 'Envelope elegante com ajuste perfeito ao corpo.', images: ['/images/saia-2-1.jpg', '/images/saia-2-2.jpg', '/images/saia-2-3.jpg', '/images/saia-2-4.jpg', '/images/saia-2-5.jpg'], popularity: 80, isNew: false },
  { id: 'p11', name: 'Look Casual Toscana', originalPrice: 279.9, salePrice: 229.9, category: 'casual', shortDescription: 'Peca versatil para o dia a dia com acabamento premium.', images: ['/images/casual-1-1.jpg', '/images/casual-1-2.jpg', '/images/casual-1-3.jpg', '/images/casual-1-4.jpg', '/images/casual-1-5.jpg'], popularity: 77, isNew: true },
  { id: 'p12', name: 'Look Casual Sienna', originalPrice: 269.9, salePrice: 219.9, category: 'casual', shortDescription: 'Composicao leve e sofisticada para rotina urbana.', images: ['/images/casual-2-1.jpg', '/images/casual-2-2.jpg', '/images/casual-2-3.jpg', '/images/casual-2-4.jpg', '/images/casual-2-5.jpg'], popularity: 75, isNew: false },
  { id: 'p13', name: 'Vestido Noite Dourada', originalPrice: 599.9, salePrice: 519.9, category: 'vestidos', shortDescription: 'Vestido de festa com estrutura e acabamento de alto padrao.', images: ['/images/vestido-3-1.jpg', '/images/vestido-3-2.jpg', '/images/vestido-3-3.jpg', '/images/vestido-3-4.jpg', '/images/vestido-3-5.jpg'], popularity: 98, isNew: true },
  { id: 'p14', name: 'Blusa Poa Contemporanea', originalPrice: 209.9, salePrice: 169.9, category: 'blusas', shortDescription: 'Estampa discreta e corte moderno para looks refinados.', images: ['/images/blusa-3-1.jpg', '/images/blusa-3-2.jpg', '/images/blusa-3-3.jpg', '/images/blusa-3-4.jpg', '/images/blusa-3-5.jpg'], popularity: 78, isNew: true },
  { id: 'p15', name: 'Calca Comfort Lux', originalPrice: 329.9, salePrice: 279.9, category: 'calcas', shortDescription: 'Tecido com elastano e modelagem premium de conforto.', images: ['/images/calca-3-1.jpg', '/images/calca-3-2.jpg', '/images/calca-3-3.jpg', '/images/calca-3-4.jpg', '/images/calca-3-5.jpg'], popularity: 83, isNew: false },
]

export const productsDb: Product[] = productsSeed.map((product, index) => ({
  ...product,
  stock: createStock(index + 2),
}))

export const categoryLabel: Record<ProductCategory, string> = {
  vestidos: 'Vestidos',
  calcas: 'Calcas',
  blusas: 'Blusas',
  conjuntos: 'Conjuntos',
  saias: 'Saias',
  casual: 'Casual',
}

export const adminCategoriesDb: Array<{ id: string; slug: string; name: string }> = [
  { id: 'c1', slug: 'vestidos', name: 'Vestidos' },
  { id: 'c2', slug: 'calcas', name: 'Calcas' },
  { id: 'c3', slug: 'blusas', name: 'Blusas' },
  { id: 'c4', slug: 'conjuntos', name: 'Conjuntos' },
  { id: 'c5', slug: 'saias', name: 'Saias' },
  { id: 'c6', slug: 'casual', name: 'Casual' },
]
