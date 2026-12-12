import { useEffect, useRef, useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import { apiRequest } from '../../services/api.js'
import { isOwnerEmail } from '../../services/firebase.js'

function AdminLoginDialog({ open, onClose, onLogin }) {
	const dialogRef = useRef(null)
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	useEffect(() => {
		if (!open) return undefined
		let active = true
		apiRequest('/health').catch((requestError) => {
			if (!active) return
			setError(requestError.code === 'FIREBASE_NOT_CONFIGURED'
				? requestError.message
				: `Could not check the sign-in service: ${requestError.message}`)
		})
		return () => { active = false }
	}, [open])

	function handleClose() {
		setError('')
		setNotice('')
		onClose()
	}

	async function handleSubmit(event) {
		event.preventDefault()
		const form = event.currentTarget
		const formData = new FormData(form)
		setSubmitting(true)
		setError('')
		setNotice('')
		try {
			const { user } = await apiRequest('/auth/login', {
				method: 'POST',
				body: JSON.stringify({
					email: formData.get('email'),
					password: formData.get('password'),
				}),
			})
			if (!isOwnerEmail(user)) {
				await apiRequest('/auth/logout', { method: 'POST' })
				form.reset()
				setError('Access denied: this account is not the portfolio owner.')
				return
			}
			if (!user.emailVerified) {
				await apiRequest('/auth/send-verification-email', { method: 'POST' })
				await apiRequest('/auth/logout', { method: 'POST' })
				form.elements.password.value = ''
				setNotice(`Verification email sent to ${user.email}. Check your inbox and spam folder, follow the link, then sign in again.`)
				return
			}
			form.reset()
			onLogin(user)
		} catch (requestError) {
			setError(requestError.message || 'Firebase sign-in failed.')
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<dialog className="project-links-dialog project-links-dialog--login" ref={dialogRef} onCancel={handleClose} onClick={(event) => { if (event.target === event.currentTarget) handleClose() }}>
			<div className="project-links-dialog__content">
				<header className="project-links-dialog__header"><div><p><ShieldCheck size={14} /> Owner access</p><h2>Sign in to manage</h2><span>Only the configured portfolio owner can edit project links.</span></div><button type="button" onClick={handleClose} aria-label="Close owner sign in"><X size={18} /></button></header>
				<form className="project-links-dialog__form" onSubmit={handleSubmit}>
					<label>Email<input name="email" type="email" autoComplete="username" required maxLength="254" /></label>
					<label>Password<input name="password" type="password" autoComplete="current-password" required /></label>
					<button className="premium-button premium-button--primary" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
					{error && <p className="project-links-dialog__status" role="alert">{error}</p>}
					{notice && <p className="project-links-dialog__status project-links-dialog__status--success" role="status" aria-live="polite">{notice}</p>}
				</form>
			</div>
		</dialog>
	)
}

export default AdminLoginDialog
