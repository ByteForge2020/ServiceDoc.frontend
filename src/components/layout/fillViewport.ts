import type { Theme } from '@mui/material/styles'

/**
 * The height of what is left of the window under the app bar and inside the page's own padding (`AppLayout`: the bar's
 * spacer toolbar, then `py: 4` of the container), so a page can be exactly one screen tall and scroll inside, not as a whole.
 * The bar's height changes with the window (`theme.mixins.toolbar`), so each of its sizes gets its own rule.
 */
export function fillViewport(theme: Theme) {
  const { minHeight, ...queries } = theme.mixins.toolbar as Record<string, unknown>
  const heightFor = (barHeight: unknown) => `calc(100dvh - ${barHeight}px - ${theme.spacing(8)})`

  return {
    height: heightFor(minHeight),
    ...Object.fromEntries(
      Object.entries(queries).map(([query, rule]) => [query, { height: heightFor((rule as { minHeight: number }).minHeight) }]),
    ),
  }
}
