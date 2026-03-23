import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { CartDrawer } from './features/cart/CartDrawer'

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <CartDrawer />
    </>
  )
}

export default App
