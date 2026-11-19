import LogoutIcon from '@mui/icons-material/Logout'
import MenuIcon from '@mui/icons-material/Menu'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import Toolbar from '@mui/material/Toolbar'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { signOut } from '../../features/auth/authSlice'
import { LanguageSwitcher } from './LanguageSwitcher'
import { findNavItem } from './navItems'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const user = useAppSelector((state) => state.auth.user)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // The app bar names the section of the side menu the page belongs to (never the product name).
  const section = findNavItem(pathname)
  // A section's own page has no heading of its own (the bar is it); a page below it (new / edit) brings its own.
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
          <Typography variant="h4" component={isSectionRoot ? 'h1' : 'div'} sx={{ flexGrow: 1 }}>
            {section ? t(section.labelKey) : ''}
          </Typography>
          {user && (
            <Typography variant="body2" sx={{ color: 'text.secondary', mr: 2 }}>
              {user.username}
            </Typography>
          )}
          <Box sx={{ mr: 2 }}>
            <LanguageSwitcher />
          </Box>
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
          <Outlet />
        </Container>
      </Box>
    </Box>
  )
}
