import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db, firebaseEnabled } from './firebase'
import { baseLoads } from './data/dispatchData'
import { filterLoadsByCompany, getDefaultCompanyId } from './tenantData'

const LOCAL_LOADS_KEY = 'zinfiniteDispatchLoads'

export function loadLocalLoads() {
  try {
    const raw = localStorage.getItem(LOCAL_LOADS_KEY)
    return raw ? JSON.parse(raw) : baseLoads
  } catch {
    return baseLoads
  }
}

export async function fetchLiveLoads(companyId = getDefaultCompanyId()) {
  if (!firebaseEnabled) {
    return filterLoadsByCompany(loadLocalLoads(), companyId)
  }

  const snap = await getDocs(query(collection(db, 'loads'), orderBy('createdAt', 'desc')))
  const rows = snap.docs.map((docSnap) => ({ firestoreId: docSnap.id, ...docSnap.data() }))
  return filterLoadsByCompany(rows.length ? rows : baseLoads, companyId)
}
