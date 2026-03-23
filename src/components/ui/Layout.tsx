import { ShoppingBag } from 'lucide-react'
import { UserCircleIcon } from '@heroicons/react/24/outline'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useCartStore } from '../../features/cart/cart.store'
import { useAuth } from '../../features/auth/auth.context'

const links = [
  { to: '/', label: 'Home' },
  { to: '/catalogo', label: 'Catalogo' },
]

export function Layout() {
  const open = useCartStore((state) => state.open)
  const count = useCartStore((state) => state.items.reduce((acc, item) => acc + item.quantity, 0))
  const { user, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-[#f8f2ed] text-zinc-800">
      <header className="sticky top-0 z-30 border-b border-zinc-200/60 bg-[#f8f2ed]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
          <NavLink to="/" className="text-lg font-semibold tracking-wide text-zinc-900">
            Neusinha Modas
          </NavLink>
          <nav className="hidden gap-5 md:flex" aria-label="Navegacao principal">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className="text-sm hover:text-zinc-900">
                {link.label}
              </NavLink>
            ))}
            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin" className="text-sm hover:text-zinc-900">
                  Admin
                </NavLink>
                <NavLink to="/admin/pedidos" className="text-sm hover:text-zinc-900">
                  Pedidos Admin
                </NavLink>
              </>
            )}
            {user && (
              <button
                className="text-sm hover:text-zinc-900"
                onClick={() => {
                  void signOut()
                }}
              >
                Sair
              </button>
            )}
          </nav>
          <div className="flex items-center gap-1">
            <Link
              to={user ? '/perfil' : '/login-cliente'}
              className="rounded-full p-2 hover:bg-white/80"
              aria-label={user ? 'Abrir perfil' : 'Fazer login'}
            >
              <UserCircleIcon className="h-5 w-5" />
            </Link>
            <button className="relative rounded-full p-2 hover:bg-white/80" onClick={open} aria-label="Abrir carrinho">
              <ShoppingBag size={20} />
              {count > 0 && (
                <span className="absolute -right-1 -top-1 rounded-full bg-rose-500 px-1.5 text-xs text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <Outlet />
      </main>
    </div>
  )
}
