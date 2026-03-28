import { addDoc, collection, getDocs, orderBy, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, firebaseEnabled, storage } from './firebase'

const WORKFLOW_LOCAL_KEY = 'zinfiniteDriverWorkflowEvents'

export function loadLocalWorkflowEvents() {
  try {
    const raw = localStorage.getItem(WORKFLOW_LOCAL_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveLocalWorkflowEvents(events) {
  localStorage.setItem(WORKFLOW_LOCAL_KEY, JSON.stringify(events))
}

export async function fetchWorkflowEvents() {
  if (!firebaseEnabled) return loadLocalWorkflowEvents()
  const snap = await getDocs(query(collection(db, 'driverWorkflowEvents'), orderBy('createdAt', 'desc')))
  return snap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }))
}

export async function uploadWorkflowFile({ loadId, phase, file, label }) {
  if (!file) return null

  if (!firebaseEnabled) {
    return {
      fileName: file.name,
      downloadURL: '',
      storagePath: `driver-workflow/${loadId}/${phase}/${Date.now()}-${file.name.replace(/\s+/g, '_')}`,
      label,
    }
  }

  const safeName = file.name.replace(/\s+/g, '_')
  const path = `driver-workflow/${loadId}/${phase}/${Date.now()}-${safeName}`
  const fileRef = ref(storage, path)
  await uploadBytes(fileRef, file)
  const downloadURL = await getDownloadURL(fileRef)
  return {
    fileName: file.name,
    downloadURL,
    storagePath: path,
    label,
  }
}

export async function saveWorkflowEvent(event) {
  if (!firebaseEnabled) {
    const row = {
      id: `local-workflow-${Date.now()}`,
      ...event,
      createdAt: new Date().toISOString(),
    }
    const next = [row, ...loadLocalWorkflowEvents()]
    saveLocalWorkflowEvents(next)
    return row
  }

  const docRef = await addDoc(collection(db, 'driverWorkflowEvents'), {
    ...event,
    createdAt: serverTimestamp(),
  })

  return {
    id: docRef.id,
    ...event,
    createdAt: new Date().toISOString(),
  }
}

export async function updateLoadStatus(load, status, extra = {}) {
  if (firebaseEnabled && load?.firestoreId) {
    await updateDoc(doc(db, 'loads', load.firestoreId), {
      status,
      ...extra,
    })
    return { ...load, status, ...extra }
  }

  const localLoadsKey = 'zinfiniteDispatchLoads'
  const raw = localStorage.getItem(localLoadsKey)
  const rows = raw ? JSON.parse(raw) : []
  const next = rows.map((row) => {
    const matches = row.localId
      ? row.localId === load.localId
      : row.id === load.id
    return matches ? { ...row, status, ...extra } : row
  })
  localStorage.setItem(localLoadsKey, JSON.stringify(next))
  return { ...load, status, ...extra }
}
