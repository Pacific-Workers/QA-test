import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { login } from './auth'
import { referralsRouter } from './routes/referrals'

const app = express()
app.use(express.json())

const dirname = path.dirname(fileURLToPath(import.meta.url))
app.use(express.static(path.join(dirname, '..', 'public')))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})
app.post('/api/auth/login', login)
app.use('/api/referrals', referralsRouter)

const port = Number(process.env.PORT) || 3000
app.listen(port, () => {
  console.log(`Referral Intake Portal running on http://localhost:${port}`)
})
