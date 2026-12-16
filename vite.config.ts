import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// The customer's page (public.html) is a separate entry served at /s/<token>. In production the host rewrites /s/* to it;
// this does the same for the dev and preview servers.
function publicPageRewrite(): Plugin {
  const middleware = (req: { url?: string }, _res: unknown, next: () => void) => {
    if (req.url?.startsWith('/s/')) {
      req.url = '/public.html'
    }
    next()
  }

  return {
    name: 'public-page-rewrite',
    configureServer: (server) => void server.middlewares.use(middleware),
    configurePreviewServer: (server) => void server.middlewares.use(middleware),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), publicPageRewrite()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
        public: resolve(__dirname, 'public.html'),
      },
    },
  },
})
