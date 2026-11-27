import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { ButtonLink, Loading, TestMode } from './components/common/ui.jsx'
import { MerchantLayout, PublicLayout, RequireAuth } from './components/layout/Layouts.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Payments from './pages/Payments.jsx'
import PaymentDetails from './pages/PaymentDetails.jsx'
import Transactions from './pages/Transactions.jsx'
import Refunds from './pages/Refunds.jsx'
import Settings from './pages/Settings.jsx'

const ApiDocs = lazy(() => import('./pages/ApiDocs.jsx'))
const Sandbox = lazy(() => import('./pages/Sandbox.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))

export default function App() {
  return <AuthProvider>
    <Suspense fallback={<main className="access-state"><TestMode /><Loading /></main>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/docs" element={<ApiDocs />} />
          <Route path="*" element={<main className="access-state"><h1>Page not found</h1><ButtonLink to="/">Back to LedgerPay</ButtonLink></main>} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<MerchantLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/payments/:id" element={<PaymentDetails />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/refunds" element={<Refunds />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/sandbox" element={<Sandbox />} />
            <Route path="/dashboard/docs" element={<ApiDocs embedded />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  </AuthProvider>
}
