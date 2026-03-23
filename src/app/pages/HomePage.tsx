import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { SparklesIcon } from '@heroicons/react/24/solid'
import { Seo } from '../../components/ui/Seo'

const categories = [
  { name: 'Vestidos', img: '/images/vestido-1-1.jpg' },
  { name: 'Conjuntos', img: '/images/conjunto-1-1.jpg' },
  { name: 'Blusas', img: '/images/blusa-1-1.jpg' },
]

export default function HomePage() {
  return (
    <div className="space-y-12">
      <Seo title="Moda Plus Size Premium" description="E-commerce premium de moda plus size com curadoria sofisticada." />
      <section className="relative overflow-hidden rounded-[2rem] bg-[#efe2d7] p-7 md:p-14">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl space-y-6">
          <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Luxo editorial</p>
          <SparklesIcon className="h-6 w-6 text-amber-500" />
          <h1 className="text-3xl font-semibold leading-tight text-zinc-900 md:text-5xl">Moda plus size para mulheres que valorizam presenca e conforto.</h1>
          <p className="text-zinc-600">Caimento impecavel, paleta refinada e experiencia de compra acolhedora para todos os momentos.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/catalogo" className="rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white">Explorar catalogo</Link>
            <Link to="/checkout" className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-200">Comprar agora</Link>
          </div>
        </motion.div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {categories.map((category, index) => (
          <motion.article key={category.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="group overflow-hidden rounded-3xl bg-white">
            <img
              src={category.img}
              alt={category.name}
              onError={(event) => {
                event.currentTarget.src = '/images/fallback.svg'
              }}
              className="aspect-[4/3] w-full object-cover transition group-hover:scale-105"
            />
            <div className="flex items-center justify-between p-4">
              <p className="font-medium">{category.name}</p>
              <ArrowRight size={16} />
            </div>
          </motion.article>
        ))}
      </section>

      <section className="grid gap-4 rounded-3xl bg-white p-6 md:grid-cols-3">
        {['Modelagem impecavel', 'Entrega premium', 'Atendimento humanizado'].map((item) => (
          <div key={item} className="rounded-2xl bg-[#faf6f2] p-4 text-sm font-medium text-zinc-700">{item}</div>
        ))}
      </section>
    </div>
  )
}
