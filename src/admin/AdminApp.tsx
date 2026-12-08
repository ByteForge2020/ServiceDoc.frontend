import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AdminRouter } from './routes/AdminRouter'

// A data router (not <BrowserRouter>) because useBlocker, which guards unsaved changes, needs one.
const router = createBrowserRouter([{ path: '*', element: <AdminRouter /> }])

function AdminApp() {
  return <RouterProvider router={router} />
}

export default AdminApp
