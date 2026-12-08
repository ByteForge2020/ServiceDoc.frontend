import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useTranslation } from 'react-i18next'
import { useBlocker } from 'react-router-dom'
import { useConfirm } from '../../app/confirm/useConfirm'
import { AppointmentsTab } from './appointments/AppointmentsTab'
import { LocationTab } from './location/LocationTab'
import { useHasUnsavedChanges } from './settingsSaveContext'
import { SettingsSaveSlot, SettingsSaveSlotProvider } from './SettingsSaveSlot'
import { WorkOrdersTab } from './workOrders/WorkOrdersTab'

export function SettingsPage() {
  return (
    <SettingsSaveSlotProvider>
      <SettingsTabs />
    </SettingsSaveSlotProvider>
  )
}

function SettingsTabs() {
  const { t } = useTranslation()
  const confirm = useConfirm()
  const hasUnsavedChanges = useHasUnsavedChanges()
  const [tab, setTab] = useState(0)

  function confirmLeave() {
    return confirm({
      title: t('unsavedChanges.title'),
      message: t('unsavedChanges.message'),
      confirmLabel: t('unsavedChanges.leave'),
      cancelLabel: t('unsavedChanges.stay'),
      destructive: true,
    })
  }

  // A tab unmounts when another opens, so its unsaved edits would be lost without a word.
  async function handleTabChange(next: number) {
    if (next === tab) {
      return
    }

    if (hasUnsavedChanges() && !(await confirmLeave())) {
      return
    }

    setTab(next)
  }

  // Same for leaving the page: side menu, back button, links. Closing the tab is covered by beforeunload.
  const blocker = useBlocker(({ currentLocation, nextLocation }) => {
    const samePage = currentLocation.pathname === nextLocation.pathname
    return !samePage && hasUnsavedChanges()
  })

  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return
    }

    confirmLeave().then((leave) => (leave ? blocker.proceed() : blocker.reset()))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocker.state])

  return (
    <Box>
      {/* Sticks under the app bar like FormPageHeader, so the tabs and Save stay at hand however far the tab scrolls. */}
      <Box
        sx={{
          position: 'sticky',
          top: { xs: 56, sm: 64 },
          zIndex: 2,
          bgcolor: 'background.default',
          mt: -4,
          pt: 4,
          pb: 3,
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            variant="scrollable"
            scrollButtons="auto"
            value={tab}
            onChange={(_event, newValue: number) => handleTabChange(newValue)}
            sx={{ borderBottom: 'none' }}
          >
            <Tab label={t('locationInfo.tabLabel')} value={0} />
            <Tab label={t('appointments.tabLabel')} value={1} />
            <Tab label={t('workOrderSettings.tabLabel')} value={2} />
          </Tabs>
        </Box>
        <SettingsSaveSlot />
      </Box>

      {tab === 0 && <LocationTab />}
      {tab === 1 && <AppointmentsTab />}
      {tab === 2 && <WorkOrdersTab />}
    </Box>
  )
}
