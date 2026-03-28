import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db, firebaseEnabled } from './firebase'

const AuthContext = createContext(null)

const demoUser = { uid: 'demo-admin', email: 'demo@zinfinite.local' }
const demoProfile = { name: 'Demo Admin', email: 'demo@zinfinite.local', role: 'admin', companyId: 'zinfinite-logistics' }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!firebaseEnabled) {
      setUser(demoUser)
      setProfile(demoProfile)
      setLoading(false)
      return
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        try {
          const ref = doc(db, 'users', firebaseUser.uid)
          const snap = await getDoc(ref)
          setProfile(snap.exists() ? snap.data() : null)
        } catch (error) {
          console.error(error)
          setProfile(null)
        }
      } else {
        setProfile(null)
      }

      setLoading(false)
    })

    return () => unsub()
  }, [])

  const logout = () => {
    if (!firebaseEnabled) {
      setUser(demoUser)
      setProfile(demoProfile)
      return Promise.resolve()
    }
    return signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout, firebaseEnabled }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
