import { Router, type Request, type Response } from 'express'
import { referrals, getNextId, simulateLatency, type Referral, type ReferralStatus } from '../db'
import { requireAuth } from '../auth'

export const referralsRouter = Router()

const VALID_STATUSES: ReferralStatus[] = ['Pending', 'Approved', 'Closed']

function toInt(value: unknown, fallback: number): number {
  const n = parseInt(String(value), 10)
  return Number.isNaN(n) ? fallback : n
}

referralsRouter.get('/', requireAuth, async (req: Request, res: Response) => {
  await simulateLatency()

  let results = referrals
  const status = req.query.status
  if (typeof status === 'string' && status !== '') {
    results = results.filter((r) => r.status === status)
  }

  const page = Math.max(toInt(req.query.page, 1), 1)
  const limit = Math.min(Math.max(toInt(req.query.limit, 5), 1), 50)
  const start = page * limit
  const data = results.slice(start, start + limit)

  res.json({ data, page, limit, total: results.length })
})

referralsRouter.get('/:id', requireAuth, async (req: Request, res: Response) => {
  await simulateLatency()

  const referral = referrals.find((r) => r.id === Number(req.params.id))
  if (!referral) {
    res.status(404).json({ error: 'Referral not found' })
    return
  }
  res.json(referral)
})

referralsRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  const body = req.body ?? {}
  const patientName = typeof body.patientName === 'string' ? body.patientName.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const dateOfInjury = typeof body.dateOfInjury === 'string' ? body.dateOfInjury : ''

  if (!patientName) {
    res.status(400).json({ error: 'patientName is required' })
    return
  }
  if (!email) {
    res.status(400).json({ error: 'email is required' })
    return
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfInjury) || Number.isNaN(Date.parse(dateOfInjury))) {
    res.status(400).json({ error: 'dateOfInjury is required and must be formatted as YYYY-MM-DD' })
    return
  }

  const duplicate = referrals.find(
    (r) => r.email.toLowerCase() === email.toLowerCase() && r.dateOfInjury === dateOfInjury
  )
  if (duplicate) {
    res.status(409).json({ error: 'A referral for this patient and injury date already exists' })
    return
  }

  await simulateLatency()

  const referral: Referral = {
    id: getNextId(),
    patientName,
    email,
    dateOfInjury,
    status: 'Pending',
    createdAt: new Date().toISOString()
  }
  referrals.push(referral)

  res.status(201).json(referral)
})

referralsRouter.put('/:id', requireAuth, async (req: Request, res: Response) => {
  await simulateLatency()

  const referral = referrals.find((r) => r.id === Number(req.params.id))
  if (!referral) {
    res.status(404).json({ error: 'Referral not found' })
    return
  }

  const body = req.body ?? {}

  if (body.status !== undefined) {
    if (!VALID_STATUSES.includes(body.status)) {
      res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` })
      return
    }
    referral.status = body.status
  }
  if (body.patientName !== undefined) {
    if (typeof body.patientName !== 'string' || !body.patientName.trim()) {
      res.status(400).json({ error: 'patientName must be a non-empty string' })
      return
    }
    referral.patientName = body.patientName.trim()
  }
  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || !body.email.trim()) {
      res.status(400).json({ error: 'email must be a non-empty string' })
      return
    }
    referral.email = body.email.trim()
  }

  res.json(referral)
})

referralsRouter.delete('/:id', async (req: Request, res: Response) => {
  await simulateLatency()

  const index = referrals.findIndex((r) => r.id === Number(req.params.id))
  if (index === -1) {
    res.status(404).json({ error: 'Referral not found' })
    return
  }
  referrals.splice(index, 1)
  res.status(204).end()
})
