
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { useAuth } from './AuthContext'
import { db, firebaseEnabled } from './firebase'
import { demoCompanies, getDefaultCompanyId, normalizeCompanyId } from './tenantData'

const TenantContext = createContext(null)
const STORAGE_KEY = 'zinfiniteActiveCompanyId'

export function TenantProvider({ children }) {
  const { profile } = useAuth()
  const [companies, setCompanies] = useState(demoCompanies)
  const [selectedCompanyId, setSelectedCompanyId] = useState(getDefaultCompanyId())

  useEffect(() => {
    let active = true
    async function loadCompanies() {
      if (!firebaseEnabled) {
        if (active) setCompanies(demoCompanies)
        return
      }
      try {
        const snap = await getDocs(query(collection(db, 'companies'), orderBy('name')))
        const rows = snap.docs.map((item) => ({ id: item.id, ...item.data() }))
        if (active) setCompanies(rows.length ? rows : demoCompanies)
      } catch {
        if (active) setCompanies(demoCompanies)
      }
    }
    loadCompanies()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const profileCompanyId = normalizeCompanyId(profile?.companyId || '')
    const stored = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : ''
    if (profile?.role === 'admin') {
      setSelectedCompanyId(normalizeCompanyId(stored || profileCompanyId || getDefaultCompanyId()))
    } else {
      setSelectedCompanyId(profileCompanyId || getDefaultCompanyId())
    }
  }, [profile?.companyId, profile?.role])

  function switchCompany(nextCompanyId) {
    const normalized = normalizeCompanyId(nextCompanyId)
    setSelectedCompanyId(normalized)
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, normalized)
    }
  }

  const activeCompany = useMemo(() => {
    return companies.find((company) => normalizeCompanyId(company.id) === normalizeCompanyId(selectedCompanyId)) || companies[0] || demoCompanies[0]
  }, [companies, selectedCompanyId])

  return (
    <TenantContext.Provider value={{
      companies,
      activeCompany,
      currentCompanyId: normalizeCompanyId(activeCompany?.id || selectedCompanyId || getDefaultCompanyId()),
      canSwitchCompanies: profile?.role === 'admin',
      switchCompany,
    }}>
      {children}
    </TenantContext.Provider>
  )
}

export function useTenant() {
  return useContext(TenantContext)
}
