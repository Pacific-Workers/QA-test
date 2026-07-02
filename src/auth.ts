import type { Request, Response, NextFunction } from 'express'
import { randomUUID } from 'node:crypto'
import { tokens } from './db'

const USERNAME = 'admin'
const PASSWORD = 'Pacific123!'

export async function login(req: Request, res: Response): Promise<void> {
  const { username, password } = req.body ?? {}
  if (username !== USERNAME || password !== PASSWORD) {
    res.status(401).json({ error: 'Invalid credentials' })
    return
  }
  const token = randomUUID()
  tokens.add(token)
  res.json({ token })
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? ''
  const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : null
  if (!token || !tokens.has(token)) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  next()
}
