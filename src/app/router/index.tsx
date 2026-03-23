import { Suspense, lazy, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { Layout } from '../../components/ui/Layout'
import { RequireAuth } from '../../features/auth/RequireAuth'

const HomePage = lazy(() => import('../pages/HomePage'))
const CatalogPage = lazy(() => import('../pages/CatalogPage'))
const ProductPage = lazy(() => import('../pages/ProductPage'))
const CheckoutPage = lazy(() => import('../pages/CheckoutPage'))
const AdminPage = lazy(() => import('../pages/AdminPage'))
const CustomerProfilePage = lazy(() => import('../pages/CustomerProfilePage'))
const AdminOrdersPage = lazy(() => import('../pages/AdminOrdersPage'))
const CustomerLoginPage = lazy(() => import('../pages/CustomerLoginPage'))
const CustomerSignupPage = lazy(() => import('../pages/CustomerSignupPage'))
const AdminLoginPage = lazy(() => import('../pages/AdminLoginPage'))
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'))

const withSuspense = (node: ReactNode) => <Suspense fallback={<p>Carregando...</p>}>{node}</Suspense>

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: withSuspense(<HomePage />) },
      { path: 'catalogo', element: withSuspense(<CatalogPage />) },
      { path: 'produto/:id', element: withSuspense(<ProductPage />) },
      {
        path: 'checkout',
        element: withSuspense(
          <RequireAuth>
            <CheckoutPage />
          </RequireAuth>,
        ),
      },
      {
        path: 'perfil',
        element: withSuspense(
          <RequireAuth>
            <CustomerProfilePage />
          </RequireAuth>,
        ),
      },
      {
        path: 'cadastro',
        element: withSuspense(
          <RequireAuth>
            <CustomerProfilePage />
          </RequireAuth>,
        ),
      },
      {
        path: 'pedidos',
        element: withSuspense(
          <RequireAuth>
            <CustomerProfilePage />
          </RequireAuth>,
        ),
      },
      {
        path: 'admin',
        element: withSuspense(
          <RequireAuth role="admin">
            <AdminPage />
          </RequireAuth>,
        ),
      },
      {
        path: 'admin/pedidos',
        element: withSuspense(
          <RequireAuth role="admin">
            <AdminOrdersPage />
          </RequireAuth>,
        ),
      },
      { path: 'login-cliente', element: withSuspense(<CustomerLoginPage />) },
      { path: 'cadastro-cliente', element: withSuspense(<CustomerSignupPage />) },
      { path: 'login-admin', element: withSuspense(<AdminLoginPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) },
    ],
  },
])
