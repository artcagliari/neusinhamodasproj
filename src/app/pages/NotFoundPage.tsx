import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="rounded-3xl bg-white p-10 text-center">
      <h1 className="text-2xl font-semibold">Pagina nao encontrada</h1>
      <Link to="/" className="mt-4 inline-block rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white">
        Voltar para home
      </Link>
    </div>
  )
}
