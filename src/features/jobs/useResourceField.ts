import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { FormSelectOption } from '../../components/form/FormSelect'
import { useServiceBaysQuery } from '../settings/serviceBays/queries'
import { useTeamMembersQuery } from '../settings/teamMembers/queries'
import { technicianDisplayName } from './technicianUtils'

/** The "who / where" field of the work forms: what it is called, and what can be picked. */
export interface ResourceField {
  label: string
  placeholder: string
  options: FormSelectOption<string>[]
}

/** The employee a job is assigned to: every member of the team, as in the technicians calendar. */
export function useTechnicianField(): ResourceField {
  const { t } = useTranslation()
  const { data: teamMembers } = useTeamMembersQuery()

  const options = useMemo(
    () => (teamMembers ?? []).map((member) => ({ value: member.id, label: technicianDisplayName(member) })),
    [teamMembers],
  )

  return { label: t('jobs.resource.technician'), placeholder: t('jobs.resource.technicianPlaceholder'), options }
}

/** The service bay a booking is for: every bay that isn't deleted. */
export function useServiceBayField(): ResourceField {
  const { t } = useTranslation()
  const { data: serviceBays } = useServiceBaysQuery()

  const options = useMemo(
    () => (serviceBays ?? []).map((bay) => ({ value: bay.id, label: bay.name })),
    [serviceBays],
  )

  return { label: t('jobs.resource.serviceBay'), placeholder: t('jobs.resource.serviceBayPlaceholder'), options }
}

/**
 * The optional second resource of the work forms: the service bay a job also books, or the employees a booking also
 * gives a job. One save creates (or changes, or removes) the linked entries too, for the same time.
 */
export interface LinkedResourceField {
  /** A booking can have several employees; a job has one bay. */
  multiple: boolean
  label: string
  placeholder: string
  options: FormSelectOption<string>[]
}

/** The bay a job books together with itself. */
export function useLinkedServiceBayField(): LinkedResourceField {
  const { t } = useTranslation()
  const { options } = useServiceBayField()

  return {
    multiple: false,
    label: t('slotForm.linked.bayLabel'),
    placeholder: t('slotForm.linked.bayPlaceholder'),
    options,
  }
}

/** The employees a booking gives a job to together with itself. */
export function useLinkedTechniciansField(): LinkedResourceField {
  const { t } = useTranslation()
  const { options } = useTechnicianField()

  return {
    multiple: true,
    label: t('slotForm.linked.techniciansLabel'),
    placeholder: t('slotForm.linked.techniciansPlaceholder'),
    options,
  }
}
