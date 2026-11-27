import { useState } from 'react'
import { ArrowLeftRight, BookOpen, CreditCard, FlaskConical, LayoutDashboard, Menu, RotateCcw, Settings, X } from 'lucide-react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { Brand, Button, ButtonLink, Feedback, Loading, TestMode } from '../common/ui.jsx'

const navLinks = [
  { to: '/dashboard', title: 'Overview', icon: LayoutDashboard },
  { to: '/payments', title: 'Payments', icon: CreditCard },
  { to: '/transactions', title: 'Transactions', icon: ArrowLeftRight },
  { to: '/refunds', title: 'Refunds', icon: RotateCcw },
  { to: '/sandbox', title: 'API Sandbox', icon: FlaskConical },
  { to: '/dashboard/docs', title: 'API Documentation', icon: BookOpen },
  { to: '/settings', title: 'Settings', icon: Settings }
]

export function PublicLayout() {
  const { merchant } = useAuth()
  return <div className="public-layout">
    <header className="public-header">
      <div className="public-nav">
        <Brand />
        <nav aria-label="Public navigation">
          <NavLink to="/docs">API Docs</NavLink>
          {merchant ? <ButtonLink to="/dashboard">Dashboard</ButtonLink> : <ButtonLink to="/login" tone="secondary">Sign in</ButtonLink>}
          <TestMode />
        </nav>
      </div>
    </header>
    <Outlet />
    <footer className="public-footer"><span>LedgerPay</span><p>Sandbox only. No real money is transferred.</p></footer>
  </div>
}

export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()

  if (auth.loading) return <main className="access-state"><TestMode /><Loading text="Checking your session…" /></main>
  if (auth.error) return <main className="access-state"><TestMode /><Feedback error={auth.error} /><Button onClick={auth.retry}>Retry</Button></main>
  if (!auth.merchant) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

export function MerchantLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { merchant } = useAuth()
  const initials = merchant.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase()

  return <div className="workspace">
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className={menuOpen ? 'sidebar sidebar-open' : 'sidebar'} id="merchant-sidebar">
      <div className="sidebar-brand"><Brand /></div>
      <nav aria-label="Merchant navigation">
        {navLinks.map(({ to, title, icon: Icon }) => (
          <NavLink key={to} end={to === '/dashboard'} to={to} onClick={() => setMenuOpen(false)}>
            <Icon size={18} aria-hidden="true" />{title}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer"><FlaskConical size={16} aria-hidden="true" /> Sandbox environment</div>
    </aside>
    <div className="workspace-body">
      <header className="workspace-header">
        <button type="button" className="menu-button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-controls="merchant-sidebar" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
        <span className="workspace-name">Merchant workspace</span>
        <div className="workspace-profile">
          <TestMode />
          <NavLink to="/settings" className="profile-link" aria-label={`Settings for ${merchant.name}`}>
            <span className="avatar">{initials}</span>
            <span><strong>{merchant.name}</strong><small>{merchant.businessName}</small></span>
          </NavLink>
        </div>
      </header>
      <main className="workspace-content" id="main"><Outlet /></main>
    </div>
  </div>
}
