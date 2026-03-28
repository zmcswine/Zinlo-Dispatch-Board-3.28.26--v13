import { useState } from 'react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase'
import { useNavigate } from 'react-router-dom'
import { useTheme } from '../ThemeContext'
import { useAuth } from '../AuthContext'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const { firebaseEnabled } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, email, password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-wrap branded-login">
      <div className="login-card">
        <div className="top-actions">
          <button type="button" className="ghost-btn compact" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
        </div>

        <div className="login-brand-block">
          <div className="logo-surface logo-surface-login">
            <img src="/images/zinfinite-logo.png" alt="Zinfinite Logistics LLC logo" className="login-brand-logo" />
          </div>
          <h1>Zinfinite Dispatch Login</h1>
          <p>Admin, dispatcher, and driver secure access</p>
          <div className="login-brand-tagline">Providing business solutions for companies</div>
        </div>

        <div className="business-strip">
          <div>📞 (404) 330-9055</div>
          <div>📠 (404) 407-5927</div>
          <div>✉️ dispatch@zinfinitelogistics.com</div>
          <div>🌐 www.zinfinitelogistics.com</div>
        </div>

        <div className="role-preview">
          <span className="role-badge role-admin">admin</span>
          <span className="role-badge role-dispatcher">dispatcher</span>
          <span className="role-badge role-driver">driver</span>
        </div>

        {!firebaseEnabled ? (
          <div className="demo-box">
            <strong>Demo mode is on.</strong>
            <p className="muted">
              Firebase environment variables are missing, so the app opens in a visual demo mode for Vercel previews.
            </p>
            <button type="button" onClick={() => navigate('/dashboard')}>Open Demo Dashboard</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <div className="error">{error}</div>}
            <button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
