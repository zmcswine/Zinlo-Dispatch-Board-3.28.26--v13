import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './AuthContext'
import { ThemeProvider } from './ThemeContext'
import { TenantProvider } from './TenantContext'
import { HelpProvider } from './help/HelpContext'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage'
import DispatchPage from './pages/DispatchPage'
import DriverPage from './pages/DriverPage'
import TrackingPage from './pages/TrackingPage'
import CheckCallsPage from './pages/CheckCallsPage'
import DocumentsPage from './pages/DocumentsPage'
import IntegrationsPage from './pages/IntegrationsPage'
import FinancePage from './pages/FinancePage'
import AnalyticsPage from './pages/AnalyticsPage'
import ContactsPage from './pages/ContactsPage'
import CarriersPage from './pages/CarriersPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import ValuePage from './pages/ValuePage'
import MarketplacePage from './pages/MarketplacePage'
import LoadBoardPage from './pages/LoadBoardPage'
import CarrierNetworkPage from './pages/CarrierNetworkPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TenantProvider>
          <HelpProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
          <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["admin", "dispatcher", "driver"]}><DashboardPage /></ProtectedRoute>} />
          <Route path="/dispatch" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><DispatchPage /></ProtectedRoute>} />
          <Route path="/tracking" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><TrackingPage /></ProtectedRoute>} />
          <Route path="/check-calls" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><CheckCallsPage /></ProtectedRoute>} />
          <Route path="/documents" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><DocumentsPage /></ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><IntegrationsPage /></ProtectedRoute>} />
          <Route path="/finance" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><FinancePage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/contacts" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><ContactsPage /></ProtectedRoute>} />
          <Route path="/carriers" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><CarriersPage /></ProtectedRoute>} />
          <Route path="/driver" element={<ProtectedRoute allowedRoles={["admin", "dispatcher", "driver"]}><DriverPage /></ProtectedRoute>} />
          <Route path="/platform-value" element={<ProtectedRoute allowedRoles={["admin", "dispatcher", "driver"]}><ValuePage /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><MarketplacePage /></ProtectedRoute>} />
          <Route path="/load-board" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><LoadBoardPage /></ProtectedRoute>} />
          <Route path="/carrier-network" element={<ProtectedRoute allowedRoles={["admin", "dispatcher"]}><CarrierNetworkPage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
          </HelpProvider>
        </TenantProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
