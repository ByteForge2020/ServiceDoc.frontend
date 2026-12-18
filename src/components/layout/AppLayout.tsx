import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch } from '../../app/hooks'
import { useShopLanguage } from '../../app/shop/useShopLanguage'
import { signOut } from '../../features/auth/authSlice'
import { AppBarSlotContext, AppBarTitleContext } from './appBarSlot'
import { findNavItem } from './navItems'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [menuOpen, setMenuOpen] = useState(false)
  const [startSlot, setStartSlot] = useState<HTMLElement | null>(null)
  const [endSlot, setEndSlot] = useState<HTMLElement | null>(null)
  const [pageTitle, setPageTitle] = useState<string | undefined>(undefined)
  const slots = useMemo(() => ({ start: startSlot, end: endSlot }), [startSlot, endSlot])
  useShopLanguage()
  const { pathname } = useLocation()

  // The app bar names the section of the side menu the page belongs to (never the product name).
  const section = findNavItem(pathname)
  // A section's own page has no heading of its own (the bar is it); a page below it (new / edit) brings its own,
  // either in its body or, when it names itself with `useAppBarTitle`, in the bar.
  const isSectionRoot = section?.path === pathname

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        color="default"
        elevation={0}
        sx={{ borderBottom: 1, borderColor: 'divider', zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <IconButton
            edge="start"
            onClick={() => setMenuOpen(true)}
            aria-label={t('common.openMenu')}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          {/* A page's own title can be long (a vehicle's name, plate and VIN): it gives way with an ellipsis rather than push sign-out off a phone. */}
          <Typography
            variant="h4"
            component={isSectionRoot || pageTitle ? 'h1' : 'div'}
            noWrap
            title={pageTitle}
            sx={{ flexShrink: pageTitle ? 1 : 0, minWidth: 0 }}
          >
            {pageTitle ?? (section ? t(section.labelKey) : '')}
          </Typography>
          <Box ref={setStartSlot} sx={{ display: 'flex', alignItems: 'center', ml: 4 }} />
          <Box sx={{ flexGrow: 1 }} />
          <Box ref={setEndSlot} sx={{ display: 'flex', alignItems: 'center', mr: 2 }} />
          <Tooltip title={t('common.signOut')}>
            <IconButton onClick={() => dispatch(signOut())} aria-label={t('common.signOut')}>
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <Box component="main" sx={{ flexGrow: 1, width: '100%' }}>
        <Toolbar />
        <Container maxWidth={false} sx={{ py: 4, width: '90%' }}>
          <AppBarTitleContext.Provider value={setPageTitle}>
            <AppBarSlotContext.Provider value={slots}>
              <Outlet />
            </AppBarSlotContext.Provider>
          </AppBarTitleContext.Provider>
        </Container>
      </Box>
    </Box>
  )
}
