import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppRouter } from './routes/AppRouter'

// A data router (not <BrowserRouter>) because useBlocker, which guards unsaved changes, needs one.
const router = createBrowserRouter([{ path: '*', element: <AppRouter /> }])

function App() {
  return <RouterProvider router={router} />
}

export default App
