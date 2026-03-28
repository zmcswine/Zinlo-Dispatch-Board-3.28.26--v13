const internalApiUrl = '/api/notify'
const customWebhookUrl = import.meta.env.VITE_NOTIFICATION_WEBHOOK_URL

function normalizePhone(phone = '') {
  return String(phone).replace(/[^\d+]/g, '')
}

export function buildPickupEmailBody({ load, pickupForm, pickupFiles }) {
  return [
    `Load ${load.id} has been picked up from the shipper.`,
    '',
    `Broker: ${load.broker || 'N/A'}`,
    `Driver: ${load.driver || 'N/A'}`,
    `Pickup: ${load.pickup || load.shipperAddress || 'N/A'}`,
    `Delivery: ${load.delivery || load.receiverAddress || 'N/A'}`,
    `Loaded By: ${pickupForm.loadedByName || 'N/A'}`,
    `Pickup Notes: ${pickupForm.pickupNotes || 'None'}`,
    '',
    'Proof of pickup files:',
    ...pickupFiles.map((item) => `- ${item.label}: ${item.downloadURL || item.fileName || 'attached in app'}`),
  ].join('\n')
}

export function buildDeliveryEmailBody({ load, deliveryForm, deliveryFiles }) {
  return [
    `Load ${load.id} has been delivered to the receiver.`,
    '',
    `Broker: ${load.broker || 'N/A'}`,
    `Driver: ${load.driver || 'N/A'}`,
    `Receiver: ${deliveryForm.receiverName || 'N/A'}`,
    `Delivery Notes: ${deliveryForm.deliveryNotes || 'None'}`,
    '',
    'Proof of delivery files:',
    ...deliveryFiles.map((item) => `- ${item.label}: ${item.downloadURL || item.fileName || 'attached in app'}`),
  ].join('\n')
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok || data?.ok === false) {
    throw new Error(data?.error || `Notification request failed with status ${response.status}`)
  }
  return data
}

export async function sendBrokerNotification({ type, load, subject, body, attachments = [], meta = {} }) {
  const payload = {
    type,
    subject,
    body,
    brokerEmail: load.brokerEmail || '',
    brokerPhone: load.brokerPhone || '',
    loadId: load.id,
    broker: load.broker || '',
    attachments,
    meta,
  }

  if (customWebhookUrl) {
    const data = await postJson(customWebhookUrl, payload)
    return {
      mode: data.mode || 'automated',
      emailStatus: data.email || null,
      smsStatus: data.sms || null,
    }
  }

  const data = await postJson(internalApiUrl, payload)
  return {
    mode: data.mode || 'automated',
    emailStatus: data.email || null,
    smsStatus: data.sms || null,
  }
}

export function buildManualSmsFallback(load, subject, body) {
  const smsBody = `${subject}\n\n${body}`
  return load.brokerPhone
    ? `sms:${normalizePhone(load.brokerPhone)}?body=${encodeURIComponent(smsBody)}`
    : ''
}
