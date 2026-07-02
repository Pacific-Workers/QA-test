export type ReferralStatus = 'Pending' | 'Approved' | 'Closed'

export interface Referral {
  id: number
  patientName: string
  email: string
  dateOfInjury: string // YYYY-MM-DD
  status: ReferralStatus
  createdAt: string
}

let nextId = 13

export function getNextId(): number {
  return nextId++
}

// Simulates realistic database/network latency for the in-memory store.
export function simulateLatency(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 75))
}

export const tokens = new Set<string>()

export const referrals: Referral[] = [
  { id: 1, patientName: 'Alice Johnson', email: 'alice.johnson@example.com', dateOfInjury: '2026-01-14', status: 'Pending', createdAt: '2026-01-15T09:12:00.000Z' },
  { id: 2, patientName: 'Brian Ortiz', email: 'brian.ortiz@example.com', dateOfInjury: '2025-11-03', status: 'Approved', createdAt: '2025-11-05T14:30:00.000Z' },
  { id: 3, patientName: 'Carmen Reyes', email: 'carmen.reyes@example.com', dateOfInjury: '2026-02-20', status: 'Pending', createdAt: '2026-02-21T10:45:00.000Z' },
  { id: 4, patientName: 'Daniel Kim', email: 'daniel.kim@example.com', dateOfInjury: '2025-09-27', status: 'Closed', createdAt: '2025-09-29T08:05:00.000Z' },
  { id: 5, patientName: 'Elena Vasquez', email: 'elena.vasquez@example.com', dateOfInjury: '2026-03-08', status: 'Approved', createdAt: '2026-03-09T16:20:00.000Z' },
  { id: 6, patientName: 'Frank Miller', email: 'frank.miller@example.com', dateOfInjury: '2026-04-15', status: 'Pending', createdAt: '2026-04-16T11:00:00.000Z' },
  { id: 7, patientName: 'Grace Chen', email: 'grace.chen@example.com', dateOfInjury: '2025-12-19', status: 'Closed', createdAt: '2025-12-20T13:40:00.000Z' },
  { id: 8, patientName: 'Hector Alvarez', email: 'hector.alvarez@example.com', dateOfInjury: '2026-05-02', status: 'Pending', createdAt: '2026-05-03T09:55:00.000Z' },
  { id: 9, patientName: 'Irene Walsh', email: 'irene.walsh@example.com', dateOfInjury: '2026-01-30', status: 'Approved', createdAt: '2026-02-01T15:10:00.000Z' },
  { id: 10, patientName: 'Jorge Mendoza', email: 'jorge.mendoza@example.com', dateOfInjury: '2026-06-11', status: 'Pending', createdAt: '2026-06-12T10:25:00.000Z' },
  { id: 11, patientName: 'Karen Foster', email: 'karen.foster@example.com', dateOfInjury: '2025-10-08', status: 'Closed', createdAt: '2025-10-10T12:15:00.000Z' },
  { id: 12, patientName: 'Luis Navarro', email: 'luis.navarro@example.com', dateOfInjury: '2026-02-05', status: 'Approved', createdAt: '2026-02-06T17:50:00.000Z' }
]
