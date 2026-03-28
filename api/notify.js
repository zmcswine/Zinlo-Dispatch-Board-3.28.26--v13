const json = (status, payload) => new Response(JSON.stringify(payload), {
  status,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  },
})

function normalizePhone(phone = '') {
  const digits = String(phone || '').replace(/\D/g, '')
  if (!digits) return ''
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  return digits.startsWith('+') ? digits : `+${digits}`
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function attachmentsHtml(attachments = []) {
  if (!attachments.length) return '<p>No proof files were attached in the app.</p>'
  const items = attachments.map((item) => {
    const label = escapeHtml(item.label || 'Attachment')
    const name = escapeHtml(item.fileName || 'file')
    if (item.downloadURL) {
      return `<li><strong>${label}:</strong> <a href="${escapeHtml(item.downloadURL)}">${name}</a></li>`
    }
    return `<li><strong>${label}:</strong> ${name}</li>`
  }).join('')
  return `<ul>${items}</ul>`
}

function buildHtmlEmail({ type, subject, body, loadId, broker, attachments = [], meta = {} }) {
  const headline = type === 'pickup' ? 'Proof of Pickup Submitted' : 'Proof of Delivery Submitted'
  const metaEntries = Object.entries(meta || {}).filter(([, value]) => value !== undefined && value !== null && String(value).trim() !== '')
  const metaHtml = metaEntries.length
    ? `<ul>${metaEntries.map(([key, value]) => `<li><strong>${escapeHtml(key)}:</strong> ${escapeHtml(String(value))}</li>`).join('')}</ul>`
    : '<p>No additional notes were provided.</p>'

  const bodyLines = String(body || '')
    .split('\n')
    .filter(Boolean)
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join('')

  return `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;max-width:760px;margin:0 auto;">
      <div style="background:#0b0f14;padding:20px;border-radius:14px 14px 0 0;">
        <h1 style="margin:0;color:#6ee7b7;font-size:24px;">Zinfinite Logistics LLC</h1>
        <p style="margin:8px 0 0;color:#d1d5db;">Automated broker notification</p>
      </div>
      <div style="border:1px solid #d1d5db;border-top:0;padding:24px;border-radius:0 0 14px 14px;background:#ffffff;">
        <h2 style="margin-top:0;color:#111827;">${escapeHtml(headline)}</h2>
        <p><strong>Subject:</strong> ${escapeHtml(subject || '')}</p>
        <p><strong>Load ID:</strong> ${escapeHtml(loadId || '')}</p>
        <p><strong>Broker:</strong> ${escapeHtml(broker || '')}</p>
        ${bodyLines}
        <h3 style="margin-top:24px;">Workflow Details</h3>
        ${metaHtml}
        <h3 style="margin-top:24px;">Proof Files</h3>
        ${attachmentsHtml(attachments)}
      </div>
    </div>
  `
}

async function sendEmail({ to, subject, body, html }) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.BROKER_NOTIFICATION_FROM_EMAIL

  if (!apiKey || !from || !to) {
    return { sent: false, reason: 'Email provider not configured or recipient missing.' }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text: body,
      html,
    }),
  })

  const raw = await response.text()
  let data = {}
  try {
    data = raw ? JSON.parse(raw) : {}
  } catch {
    data = { raw }
  }

  if (!response.ok) {
    throw new Error(data?.message || `Email send failed with status ${response.status}`)
  }

  return { sent: true, provider: 'resend', id: data?.id || '' }
}

async function sendSms({ to, body }) {
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM_NUMBER
  const recipient = normalizePhone(to)

  if (!sid || !token || !from || !recipient) {
    return { sent: false, reason: 'SMS provider not configured or recipient missing.' }
  }

  const form = new URLSearchParams()
  form.set('To', recipient)
  form.set('From', from)
  form.set('Body', body)

  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form,
  })

  const raw = await response.text()
  let data = {}
  try {
    data = raw ? JSON.parse(raw) : {}
  } catch {
    data = { raw }
  }

  if (!response.ok) {
    throw new Error(data?.message || `SMS send failed with status ${response.status}`)
  }

  return { sent: true, provider: 'twilio', id: data?.sid || '' }
}

export default async function handler(request) {
  if (request.method === 'OPTIONS') return json(200, { ok: true })
  if (request.method !== 'POST') return json(405, { ok: false, error: 'Method not allowed' })

  try {
    const payload = await request.json()
    const {
      type,
      subject,
      body,
      brokerEmail,
      brokerPhone,
      loadId,
      broker,
      attachments = [],
      meta = {},
    } = payload || {}

    if (!type || !subject || !body || !loadId) {
      return json(400, { ok: false, error: 'Missing required notification fields.' })
    }

    const html = buildHtmlEmail({ type, subject, body, loadId, broker, attachments, meta })
    const smsBody = `${subject}\nLoad ${loadId}\n${type === 'pickup' ? 'Proof of pickup has been uploaded.' : 'Proof of delivery has been uploaded.'}${attachments?.length ? `\nFiles: ${attachments.map((item) => item.downloadURL || item.fileName).filter(Boolean).join(' | ')}` : ''}`

    const [emailResult, smsResult] = await Promise.allSettled([
      sendEmail({ to: brokerEmail, subject, body, html }),
      sendSms({ to: brokerPhone, body: smsBody }),
    ])

    const email = emailResult.status === 'fulfilled'
      ? emailResult.value
      : { sent: false, reason: emailResult.reason?.message || 'Email send failed.' }

    const sms = smsResult.status === 'fulfilled'
      ? smsResult.value
      : { sent: false, reason: smsResult.reason?.message || 'SMS send failed.' }

    const fullyAutomated = Boolean(email.sent || sms.sent)

    return json(200, {
      ok: true,
      mode: fullyAutomated ? 'automated' : 'configured_but_not_sent',
      email,
      sms,
    })
  } catch (error) {
    return json(500, { ok: false, error: error?.message || 'Notification request failed.' })
  }
}
