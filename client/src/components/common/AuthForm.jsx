import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { Button, Feedback, Field } from './ui.jsx'

export function AuthForm({ registration = false }) {
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const destination = location.state?.from || '/dashboard'

  if (auth.merchant) return <Navigate to={destination} replace />

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    if (registration && form.password !== form.confirmPassword) {
      setError('The passwords do not match.')
      return
    }
    if (new TextEncoder().encode(form.password).length > 72) {
      setError('Enter a password of at most 72 UTF-8 bytes.')
      return
    }
    setBusy(true)
    try {
      await auth.authenticate(registration ? 'register' : 'login', form)
      navigate(destination, { replace: true })
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="auth-page">
    <div className="auth-card">
      <h1>{registration ? 'Create a merchant account' : 'Sign in to LedgerPay'}</h1>
      <p className="muted">{registration ? 'Start testing payment workflows in your own sandbox.' : 'Open your merchant workspace.'}</p>
      <form className="stack" onSubmit={submit}>
        {registration && <>
          <Field label="Full name" name="name" autoComplete="name" required minLength={2} maxLength={100} />
          <Field label="Business name" name="businessName" autoComplete="organization" required minLength={2} maxLength={120} />
        </>}
        <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={254} />
        <Field label="Password" name="password" type="password" autoComplete={registration ? 'new-password' : 'current-password'}
          required minLength={registration ? 8 : undefined} maxLength={72}>
          {registration && <small>At least 8 characters.</small>}
        </Field>
        {registration && <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" required />}
        <Feedback error={error} />
        <Button type="submit" disabled={busy}>{busy ? 'Please wait…' : registration ? 'Create account' : 'Sign in'}</Button>
      </form>
      <p className="auth-switch">{registration ? 'Already have an account?' : 'New to LedgerPay?'}{' '}
        <Link to={registration ? '/login' : '/register'} state={location.state}>{registration ? 'Sign in' : 'Create an account'}</Link>
      </p>
    </div>
  </main>
}
