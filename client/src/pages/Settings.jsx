import { useState } from 'react'
import { Button, Feedback, Field, PageHeader, Section } from '../components/common/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { request } from '../services/api.js'

function useSettingsAction() {
  const [feedback, setFeedback] = useState({})
  const [busy, setBusy] = useState(false)

  async function run(action, message) {
    if (busy) return
    setBusy(true)
    setFeedback({})
    try {
      await action()
      setFeedback({ message })
    } catch (error) {
      setFeedback({ error: error.message })
    } finally {
      setBusy(false)
    }
  }

  return { feedback, busy, run }
}

export default function Settings() {
  const { merchant, setMerchant, logout } = useAuth()
  const profile = useSettingsAction()
  const password = useSettingsAction()
  const session = useSettingsAction()

  function saveProfile(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    profile.run(async () => {
      setMerchant(await request('/auth/profile', { method: 'PATCH', body }))
    }, 'Profile updated.')
  }

  function changePassword(event) {
    event.preventDefault()
    const form = event.currentTarget
    const body = Object.fromEntries(new FormData(form))
    password.run(async () => {
      if (body.password !== body.confirmPassword) throw new Error('The passwords do not match.')
      if (new TextEncoder().encode(body.password).length > 72) throw new Error('Use at most 72 UTF-8 bytes.')
      setMerchant(await request('/auth/password', { method: 'PATCH', body }))
      form.reset()
    }, 'Password changed.')
  }

  return <>
    <PageHeader title="Settings" description="Manage your merchant profile and account access." />
    <div className="settings-grid">
      <Section title="Merchant profile">
        <form className="stack panel-body" onSubmit={saveProfile}>
          <Field label="Full name" name="name" defaultValue={merchant.name} minLength={2} maxLength={100} required />
          <Field label="Business name" name="businessName" defaultValue={merchant.businessName} minLength={2} maxLength={120} required />
          <Field label="Email address" value={merchant.email} readOnly />
          <Feedback {...profile.feedback} />
          <Button type="submit" disabled={profile.busy}>{profile.busy ? 'Saving…' : 'Save profile'}</Button>
        </form>
      </Section>
      <Section title="Change password">
        <form className="stack panel-body" onSubmit={changePassword}>
          <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" required />
          <Field label="New password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
          <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" required />
          <Feedback {...password.feedback} />
          <Button type="submit" disabled={password.busy}>{password.busy ? 'Updating…' : 'Update password'}</Button>
        </form>
      </Section>
    </div>
    <Section title="Signed-in sessions">
      <div className="panel-body stack">
        <p className="muted">Signing out ends active sessions for this merchant account.</p>
        <Feedback {...session.feedback} />
        <Button tone="secondary" disabled={session.busy} onClick={() => session.run(logout)}>Sign out</Button>
      </div>
    </Section>
  </>
}
