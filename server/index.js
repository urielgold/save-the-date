// Small Node/Express server: serves the built site and handles the contact form.
// Mail is sent through SMTP when SMTP_* env vars are set; otherwise the message is logged.
import express from 'express'
import nodemailer from 'nodemailer'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001
const dist = path.resolve(__dirname, '../dist')

app.use(express.json({ limit: '20kb' }))

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null

// naive in-memory rate limit: 5 messages / 10 min / IP
const hits = new Map()
function limited(ip) {
  const now = Date.now()
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000)
  arr.push(now)
  hits.set(ip, arr)
  return arr.length > 5
}

const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max)

app.post('/api/contact', async (req, res) => {
  if (limited(req.ip)) return res.status(429).json({ ok: false })
  const b = req.body || {}
  const msg = {
    name: clean(b.name, 120),
    email: clean(b.email, 160),
    phone: clean(b.phone, 40),
    type: clean(b.type, 60),
    date: clean(b.date, 60),
    guests: clean(b.guests, 10),
    message: clean(b.message, 4000),
    lang: clean(b.lang, 4),
  }
  if (!msg.name || !/^\S+@\S+\.\S+$/.test(msg.email)) return res.status(400).json({ ok: false, error: 'invalid' })

  const text = Object.entries(msg).map(([k, v]) => `${k}: ${v}`).join('\n')
  try {
    if (transporter) {
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.MAIL_TO || 'Davina@savethedate-israel.com',
        replyTo: msg.email,
        subject: `New enquiry · ${msg.type} · ${msg.name}`,
        text,
      })
    } else {
      console.log('[contact]\n' + text)
    }
    res.json({ ok: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ ok: false })
  }
})

app.use(express.static(dist, { maxAge: '7d', index: false }))
app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))

app.listen(PORT, () => console.log(`Save the Date server → http://localhost:${PORT}`))
