import { useEffect, useMemo, useState } from 'react'
import { getDocs, collection, orderBy, query } from 'firebase/firestore'
import Layout from '../components/Layout'
import { useAuth } from '../AuthContext'
import { db, firebaseEnabled } from '../firebase'
import { baseLoads, calculateLoadMetrics, formatCpm } from '../data/dispatchData'
import { fetchWorkflowEvents, saveWorkflowEvent, updateLoadStatus, uploadWorkflowFile } from '../driverWorkflow'
import { useTenant } from '../TenantContext'
import { filterLoadsByCompany, getDefaultCompanyId, normalizeCompanyId } from '../tenantData'
import { buildDeliveryEmailBody, buildPickupEmailBody, sendBrokerNotification } from '../notifications'

const LOCAL_LOADS_KEY = 'zinfiniteDispatchLoads'

function loadLocalLoads() {
  try {
    const raw = localStorage.getItem(LOCAL_LOADS_KEY)
    return raw ? JSON.parse(raw) : baseLoads
  } catch {
    return baseLoads
  }
}

async function fetchLoads(companyId) {
  if (!firebaseEnabled) return filterLoadsByCompany(loadLocalLoads(), companyId)
  const snap = await getDocs(query(collection(db, 'loads'), orderBy('createdAt', 'desc')))
  const rows = snap.docs.map((docSnap) => ({ firestoreId: docSnap.id, ...docSnap.data() }))
  return filterLoadsByCompany(rows.length ? rows : baseLoads, companyId)
}

function EventCard({ event }) {
  const files = event.files || []
  return (
    <article className="card top-space-sm">
      <div className="section-title-row">
        <div>
          <h3>{event.phase === 'pickup' ? 'Pickup proof saved' : 'Delivery proof saved'}</h3>
          <p className="muted no-margin">Load {event.loadId} · {event.createdAt || 'Saved'}</p>
        </div>
        <span className={`status ${event.phase === 'pickup' ? 'at-pickup' : 'delivered'}`}>{event.phase}</span>
      </div>
      <div className="mini-grid top-space-sm">
        <div><span className="label">Contact Name</span><strong>{event.contactName || '—'}</strong></div>
        <div><span className="label">Broker Email</span><strong>{event.brokerEmail || '—'}</strong></div>
        <div><span className="label">Broker Cell</span><strong>{event.brokerPhone || '—'}</strong></div>
        <div><span className="label">Notification Mode</span><strong>{event.notificationMode || 'saved'}</strong></div>
        <div><span className="label">Email Status</span><strong>{event.emailStatus?.sent ? 'Sent' : event.emailStatus?.reason || 'Not sent'}</strong></div>
        <div><span className="label">SMS Status</span><strong>{event.smsStatus?.sent ? 'Sent' : event.smsStatus?.reason || 'Not sent'}</strong></div>
      </div>
      <div className="top-space-sm">
        <span className="label">Notes</span>
        <p className="muted no-margin">{event.notes || 'No notes added.'}</p>
      </div>
      {!!files.length && (
        <div className="top-space-sm">
          <span className="label">Files</span>
          <ul className="bullet-list tight-list">
            {files.map((file) => (
              <li key={file.storagePath || file.fileName}>
                {file.downloadURL ? <a href={file.downloadURL} target="_blank" rel="noreferrer">{file.label}: {file.fileName}</a> : `${file.label}: ${file.fileName}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

export default function DriverPage() {
  const { profile } = useAuth()
  const { activeCompany, currentCompanyId } = useTenant()
  const [loads, setLoads] = useState(baseLoads)
  const [events, setEvents] = useState([])
  const [activeLoadId, setActiveLoadId] = useState('')
  const [savingPickup, setSavingPickup] = useState(false)
  const [savingDelivery, setSavingDelivery] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [pickupForm, setPickupForm] = useState({
    loadedByName: '',
    pickupNotes: '',
    trailerPhoto: null,
    bolPhoto: null,
  })
  const [deliveryForm, setDeliveryForm] = useState({
    receiverName: '',
    deliveryNotes: '',
    podPhoto: null,
  })

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const [nextLoads, nextEvents] = await Promise.all([fetchLoads(), fetchWorkflowEvents()])
        if (!active) return
        setLoads(nextLoads)
        setEvents(nextEvents)
        setActiveLoadId(nextLoads[0]?.id || '')
      } catch (err) {
        console.error(err)
        if (!active) return
        setLoads(loadLocalLoads())
        setEvents([])
        setError('Could not load live driver workflow data. Showing available load data only.')
      }
    })()
    return () => { active = false }
  }, [])

  const assignments = useMemo(() => {
    const calculated = loads.map(calculateLoadMetrics)
    const person = (profile?.name || profile?.email || '').toLowerCase().trim()
    const filtered = profile?.role === 'driver'
      ? calculated.filter((item) => (item.driver || '').toLowerCase().trim() === person)
      : calculated
    return filtered.length ? filtered : calculated
  }, [loads, profile])

  useEffect(() => {
    if (!activeLoadId && assignments[0]?.id) {
      setActiveLoadId(assignments[0].id)
    }
  }, [assignments, activeLoadId])

  const activeLoad = useMemo(() => assignments.find((item) => item.id === activeLoadId) || assignments[0], [assignments, activeLoadId])
  const activeEvents = useMemo(() => events.filter((item) => item.loadId === activeLoad?.id), [events, activeLoad])

  const setPickupField = (key, value) => setPickupForm((prev) => ({ ...prev, [key]: value }))
  const setDeliveryField = (key, value) => setDeliveryForm((prev) => ({ ...prev, [key]: value }))

  async function handlePickupSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!activeLoad) {
      setError('Select a load first.')
      return
    }
    if (!pickupForm.loadedByName.trim()) {
      setError('Enter the full name of the person who loaded the trailer.')
      return
    }
    if (!pickupForm.trailerPhoto || !pickupForm.bolPhoto) {
      setError('Upload both the load-on-trailer photo and the BOL photo before completing pickup.')
      return
    }

    try {
      setSavingPickup(true)
      const pickupFiles = (await Promise.all([
        uploadWorkflowFile({ loadId: activeLoad.id, phase: 'pickup', file: pickupForm.trailerPhoto, label: 'Load on trailer photo' }),
        uploadWorkflowFile({ loadId: activeLoad.id, phase: 'pickup', file: pickupForm.bolPhoto, label: 'BOL photo' }),
      ])).filter(Boolean)

      const subject = `Load ${activeLoad.id} picked up from shipper`
      const body = buildPickupEmailBody({ load: activeLoad, pickupForm, pickupFiles })
      const notificationResult = await sendBrokerNotification({
        type: 'pickup',
        load: activeLoad,
        subject,
        body,
        attachments: pickupFiles,
        meta: {
          loadedByName: pickupForm.loadedByName,
          pickupNotes: pickupForm.pickupNotes,
        },
      })

      const savedEvent = await saveWorkflowEvent({
        loadId: activeLoad.id,
        phase: 'pickup',
        contactName: pickupForm.loadedByName.trim(),
        notes: pickupForm.pickupNotes.trim(),
        files: pickupFiles,
        brokerEmail: activeLoad.brokerEmail || '',
        brokerPhone: activeLoad.brokerPhone || '',
        notificationMode: notificationResult.mode,
        emailStatus: notificationResult.emailStatus || null,
        smsStatus: notificationResult.smsStatus || null,
      })

      await updateLoadStatus(activeLoad, 'In Transit', {
        pickupLoadedByName: pickupForm.loadedByName.trim(),
        pickupNotes: pickupForm.pickupNotes.trim(),
        pickupProofComplete: true,
      })

      setEvents((prev) => [savedEvent, ...prev])
      setLoads((prev) => prev.map((row) => row.id === activeLoad.id ? {
        ...row,
        status: 'In Transit',
        pickupLoadedByName: pickupForm.loadedByName.trim(),
        pickupNotes: pickupForm.pickupNotes.trim(),
        pickupProofComplete: true,
      } : row))
      setPickupForm({ loadedByName: '', pickupNotes: '', trailerPhoto: null, bolPhoto: null })
      event.target.reset()
      setMessage('Pickup proof saved and broker notifications were processed automatically.')
    } catch (err) {
      console.error(err)
      setError('Could not save pickup proof or send broker notifications. Check Firebase Storage and your notification service environment variables.')
    } finally {
      setSavingPickup(false)
    }
  }

  async function handleDeliverySubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!activeLoad) {
      setError('Select a load first.')
      return
    }
    if (!deliveryForm.receiverName.trim()) {
      setError('Enter the full name of the receiver who accepted the load.')
      return
    }
    if (!deliveryForm.podPhoto) {
      setError('Upload a picture of the signed POD before completing delivery.')
      return
    }

    try {
      setSavingDelivery(true)
      const deliveryFiles = (await Promise.all([
        uploadWorkflowFile({ loadId: activeLoad.id, phase: 'delivery', file: deliveryForm.podPhoto, label: 'Signed POD photo' }),
      ])).filter(Boolean)

      const subject = `Load ${activeLoad.id} delivered`
      const body = buildDeliveryEmailBody({ load: activeLoad, deliveryForm, deliveryFiles })
      const notificationResult = await sendBrokerNotification({
        type: 'delivery',
        load: activeLoad,
        subject,
        body,
        attachments: deliveryFiles,
        meta: {
          receiverName: deliveryForm.receiverName,
          deliveryNotes: deliveryForm.deliveryNotes,
        },
      })

      const savedEvent = await saveWorkflowEvent({
        loadId: activeLoad.id,
        phase: 'delivery',
        contactName: deliveryForm.receiverName.trim(),
        notes: deliveryForm.deliveryNotes.trim(),
        files: deliveryFiles,
        brokerEmail: activeLoad.brokerEmail || '',
        brokerPhone: activeLoad.brokerPhone || '',
        notificationMode: notificationResult.mode,
        emailStatus: notificationResult.emailStatus || null,
        smsStatus: notificationResult.smsStatus || null,
      })

      await updateLoadStatus(activeLoad, 'Delivered', {
        receiverName: deliveryForm.receiverName.trim(),
        deliveryNotes: deliveryForm.deliveryNotes.trim(),
        deliveryProofComplete: true,
      })

      setEvents((prev) => [savedEvent, ...prev])
      setLoads((prev) => prev.map((row) => row.id === activeLoad.id ? {
        ...row,
        status: 'Delivered',
        receiverName: deliveryForm.receiverName.trim(),
        deliveryNotes: deliveryForm.deliveryNotes.trim(),
        deliveryProofComplete: true,
      } : row))
      setDeliveryForm({ receiverName: '', deliveryNotes: '', podPhoto: null })
      event.target.reset()
      setMessage('Delivery proof saved and broker notifications were processed automatically.')
    } catch (err) {
      console.error(err)
      setError('Could not save delivery proof or send broker notifications. Check Firebase Storage and your notification service environment variables.')
    } finally {
      setSavingDelivery(false)
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Driver View</h1>
          <p className="muted">Assigned loads, pickup proof, delivery proof, and broker notification workflow for drivers.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="card"><h3>Driver</h3><p>{profile?.name || profile?.email || 'Assigned Driver'}</p></div>
        <div className="card"><h3>Truck #</h3><p>{profile?.truckNumber || activeLoad?.truckNumber || 'T001'}</p></div>
        <div className="card"><h3>Trailer</h3><p>{profile?.trailerType || activeLoad?.trailer || '40FT Flatbed'}</p></div>
        <div className="card"><h3>Current Status</h3><p>{activeLoad?.status || profile?.driverStatus || 'Available'}</p></div>
      </div>

      <div className="card-grid two-col top-space">
        <div className="card" id="driver-active-load-card">
          <h3>Assigned Loads</h3>
          <label className="top-space-sm">
            <span>Active Load</span>
            <select value={activeLoadId} onChange={(e) => setActiveLoadId(e.target.value)}>
              {assignments.map((item) => <option key={item.firestoreId || item.localId || item.id} value={item.id}>{item.id} — {item.pickup} to {item.delivery}</option>)}
            </select>
          </label>
          <div className="table-wrap top-space-sm">
            <table>
              <thead>
                <tr>
                  <th>Load ID</th>
                  <th>Pickup</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  <th>O-DH</th>
                  <th>Loaded Miles</th>
                  <th>All Miles</th>
                  <th>D-DH</th>
                  <th>CPM Loaded</th>
                  <th>CPM Loaded + DH</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.pickup}</td>
                    <td>{item.delivery}</td>
                    <td><span className={`status ${item.status.toLowerCase().replace(/\s+/g, '-')}`}>{item.status}</span></td>
                    <td>{item.odh}</td>
                    <td>{item.loadedMiles}</td>
                    <td>{item.allMiles}</td>
                    <td>{item.ddh}</td>
                    <td>{formatCpm(item.cpmLoaded)}</td>
                    <td>{formatCpm(item.cpmLoadedWithDh)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3>Load Contact Snapshot</h3>
          <div className="mini-grid top-space-sm">
            <div><span className="label">Broker</span><strong>{activeLoad?.broker || '—'}</strong></div>
            <div><span className="label">Broker Email</span><strong>{activeLoad?.brokerEmail || '—'}</strong></div>
            <div><span className="label">Broker Cell</span><strong>{activeLoad?.brokerPhone || '—'}</strong></div>
            <div><span className="label">Commodity</span><strong>{activeLoad?.commodity || '—'}</strong></div>
            <div><span className="label">Shipper Address</span><strong>{activeLoad?.shipperAddress || activeLoad?.pickup || '—'}</strong></div>
            <div><span className="label">Receiver Address</span><strong>{activeLoad?.receiverAddress || activeLoad?.delivery || '—'}</strong></div>
          </div>
          <div className="card info-card top-space">
            <strong>Driver workflow requirement</strong>
            <p className="muted no-margin">Pickup requires a trailer photo, a BOL photo, the full name of the shipper contact who loaded the trailer, and notes. Delivery requires the receiver full name, delivery notes, and a signed POD photo.</p>
          </div>
        </div>
      </div>

      <div className="card-grid two-col top-space">
        <div className="card">
          <h3>Step 1 — Pickup Proof of Pickup</h3>
          <form id="driver-pickup-form" className="form-grid top-space-sm" onSubmit={handlePickupSubmit}>
            <label>
              <span>Full name of shipper contact who loaded driver</span>
              <input value={pickupForm.loadedByName} onChange={(e) => setPickupField('loadedByName', e.target.value)} placeholder="Full name" />
            </label>
            <label className="span-all">
              <span>Pickup notes</span>
              <textarea value={pickupForm.pickupNotes} onChange={(e) => setPickupField('pickupNotes', e.target.value)} rows="4" placeholder="Example: load was loaded with damage already prior to loading." />
            </label>
            <label>
              <span>Picture of load on trailer</span>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setPickupField('trailerPhoto', e.target.files?.[0] || null)} />
            </label>
            <label>
              <span>Picture of BOL from shipper</span>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setPickupField('bolPhoto', e.target.files?.[0] || null)} />
            </label>
            <button className="primary-btn" type="submit" disabled={savingPickup}>{savingPickup ? 'Saving pickup proof…' : 'Complete Pickup Step'}</button>
          </form>
        </div>

        <div className="card">
          <h3>Step 2 — Delivery Proof of Delivery</h3>
          <form id="driver-delivery-form" className="form-grid top-space-sm" onSubmit={handleDeliverySubmit}>
            <label>
              <span>Full name of receiver</span>
              <input value={deliveryForm.receiverName} onChange={(e) => setDeliveryField('receiverName', e.target.value)} placeholder="Receiver full name" />
            </label>
            <label className="span-all">
              <span>Notes on POD / delivery</span>
              <textarea value={deliveryForm.deliveryNotes} onChange={(e) => setDeliveryField('deliveryNotes', e.target.value)} rows="4" placeholder="Add any delivery notes shown on POD or receiver comments." />
            </label>
            <label className="span-all">
              <span>Picture of signed POD</span>
              <input type="file" accept="image/*,.pdf" onChange={(e) => setDeliveryField('podPhoto', e.target.files?.[0] || null)} />
            </label>
            <button className="primary-btn" type="submit" disabled={savingDelivery}>{savingDelivery ? 'Saving delivery proof…' : 'Complete Delivery Step'}</button>
          </form>
        </div>
      </div>

      {(message || error) && (
        <div className="card info-card top-space-sm">
          {message && <p className="success-msg">{message}</p>}
          {error && <p className="error">{error}</p>}
          <p className="muted no-margin">Automated notifications use the built-in Vercel API route. Configure Resend and Twilio environment variables in Vercel to auto-email and auto-text the broker on pickup and delivery.</p>
        </div>
      )}

      <div className="table-card top-space" id="driver-activity-log">
        <div className="section-title-row">
          <h3>Pickup & Delivery Activity</h3>
          <p className="muted no-margin">Saved workflow events for the selected load.</p>
        </div>
        {activeEvents.length ? activeEvents.map((item) => <EventCard key={item.id} event={item} />) : <div className="card top-space-sm"><p className="muted no-margin">No pickup or delivery proof saved yet for this load.</p></div>}
      </div>
    </Layout>
  )
}
