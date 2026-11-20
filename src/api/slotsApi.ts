import { apiClient } from './apiClient'

const BASE_PATH = '/api/v1/general/slots'

/** What an entry is: a work order's job or booking, or an appointment's job or booking. */
export type SlotEntryKind = 'job' | 'booking' | 'appointment-job' | 'appointment-booking'

/** Another entry in the slot of a job or a booking: an employee's job (named by the employee) or a bay booking (named by the bay). */
export interface SlotMember {
  kind: 'job' | 'booking'
  name: string
}

export const slotsApi = {
  /** The other entries in the slot of an entry, i.e. what moves along with it. Empty when it stands alone. */
  getMembers(kind: SlotEntryKind, id: string) {
    return apiClient.get<SlotMember[]>(`${BASE_PATH}/${kind}/${id}/members`).then((res) => res.data)
  },
}
