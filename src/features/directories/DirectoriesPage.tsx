import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { PhasesTab } from '../settings/phases/PhasesTab'
import { ServiceBaysTab } from '../settings/serviceBays/ServiceBaysTab'
import { ServicePrioritiesTab } from '../settings/servicePriorities/ServicePrioritiesTab'
import { ServiceRulesTab } from '../settings/serviceRules/ServiceRulesTab'
import { TeamMembersTab } from '../settings/teamMembers/TeamMembersTab'
import { WorkCatalogTab } from '../settings/workCatalog/WorkCatalogTab'

const CATALOG_TAB = 'catalog'
const TEAM_MEMBERS_TAB = 'team-members'
const SERVICE_BAYS_TAB = 'service-bays'
const PHASES_TAB = 'phases'
const SERVICE_RULES_TAB = 'service-rules'
const SERVICE_PRIORITIES_TAB = 'service-priorities'
const TABS = [CATALOG_TAB, TEAM_MEMBERS_TAB, SERVICE_BAYS_TAB, PHASES_TAB, SERVICE_RULES_TAB, SERVICE_PRIORITIES_TAB]
export const TEAM_MEMBERS_PATH = `/directories?tab=${TEAM_MEMBERS_TAB}`

export function DirectoriesPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  // The tab lives in the URL so the employee pages can return to "Employees" rather than to the first tab.
  const requestedTab = searchParams.get('tab') ?? ''
  const tab = TABS.includes(requestedTab) ? requestedTab : CATALOG_TAB

  return (
    <Stack spacing={3}>
      <Tabs
        variant="scrollable"
        scrollButtons="auto"
        value={tab}
        onChange={(_event, newValue: string) => setSearchParams(newValue === CATALOG_TAB ? {} : { tab: newValue }, { replace: true })}
      >
        <Tab label={t('workCatalog.tabLabel')} value={CATALOG_TAB} />
        <Tab label={t('teamMembers.tabLabel')} value={TEAM_MEMBERS_TAB} />
        <Tab label={t('serviceBays.tabLabel')} value={SERVICE_BAYS_TAB} />
        <Tab label={t('phases.tabLabel')} value={PHASES_TAB} />
        <Tab label={t('serviceRules.tabLabel')} value={SERVICE_RULES_TAB} />
        <Tab label={t('servicePriorities.tabLabel')} value={SERVICE_PRIORITIES_TAB} />
      </Tabs>

      {tab === CATALOG_TAB && <WorkCatalogTab />}
      {tab === TEAM_MEMBERS_TAB && <TeamMembersTab />}
      {tab === SERVICE_BAYS_TAB && <ServiceBaysTab />}
      {tab === PHASES_TAB && <PhasesTab />}
      {tab === SERVICE_RULES_TAB && <ServiceRulesTab />}
      {tab === SERVICE_PRIORITIES_TAB && <ServicePrioritiesTab />}
    </Stack>
  )
}
