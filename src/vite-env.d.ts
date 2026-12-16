/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_DEV_SUBDOMAIN?: string
  /** Where the customer's links point (a short domain that serves public.html); the app's own origin when unset. */
  readonly VITE_PUBLIC_LINK_ORIGIN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
