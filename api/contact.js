// Vercel serverless function for the contact forms.
// Sends mail through SMTP when SMTP_* environment variables are set in Vercel; otherwise logs the message.
import nodemailer from 'nodemailer'

const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false })
  const b = req.body || {}
  const msg = {
    name: clean(b.name, 120),
    email: clean(b.email, 160),
    phone: clean(b.phone, 40),
    date: clean(b.date, 40),
    service: clean(b.service, 60),
    message: clean(b.message, 4000),
  }
  if (!/^\S+@\S+\.\S+$/.test(msg.email)) return res.status(400).json({ ok: false, error: 'invalid email' })
  const text = Object.entries(msg).map(([k, v]) => `${k}: ${v}`).join('\n')
  try {
    if (process.env.SMTP_HOST) {
      const t = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      })
      await t.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.MAIL_TO || 'Davina@savethedate-israel.com',
        replyTo: msg.email,
        subject: `Website enquiry · ${msg.service || 'contact'} · ${msg.name}`,
        text,
      })
    } else {
      console.log('[contact]\n' + text)
    }
    return res.status(200).json({ ok: true })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ ok: false })
  }
}
