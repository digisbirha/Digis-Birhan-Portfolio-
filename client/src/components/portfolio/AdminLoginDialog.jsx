import { useEffect, useRef, useState } from 'react'
import { ShieldCheck, X } from 'lucide-react'
import { apiRequest } from '../../services/api.js'
import { isOwnerEmail } from '../../services/firebase.js'
import { localizedFirebaseError } from '../../services/localizedFirebaseError.js'
import useLanguage from '../../hooks/useLanguage.js'

function AdminLoginDialog({ open, onClose, onLogin }) {
	const dialogRef = useRef(null)
	const [error, setError] = useState('')
	const [notice, setNotice] = useState('')
	const [submitting, setSubmitting] = useState(false)
	const { t } = useLanguage()

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open, t])

	useEffect(() => {
		if (!open) return undefined
		let active = true
		apiRequest('/health').catch((requestError) => {
			if (!active) return
			setError(localizedFirebaseError(requestError, t))
		})
		return () => { active = false }
	}, [open, t])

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
				setError(t('login.accessDenied'))
				return
			}
			if (!user.emailVerified) {
				await apiRequest('/auth/send-verification-email', { method: 'POST' })
				await apiRequest('/auth/logout', { method: 'POST' })
				form.elements.password.value = ''
				setNotice(t('login.verificationSent', { email: user.email }))
				return
			}
			form.reset()
			onLogin(user)
		} catch (requestError) {
			setError(localizedFirebaseError(requestError, t))
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<dialog className="project-links-dialog project-links-dialog--login" ref={dialogRef} onCancel={handleClose} onClick={(event) => { if (event.target === event.currentTarget) handleClose() }}>
			<div className="project-links-dialog__content">
				<header className="project-links-dialog__header"><div><p><ShieldCheck size={14} /> {t('login.ownerAccess')}</p><h2>{t('login.title')}</h2><span>{t('login.description')}</span></div><button type="button" onClick={handleClose} aria-label={t('login.close')}><X size={18} /></button></header>
				<form className="project-links-dialog__form" onSubmit={handleSubmit}>
					<label>{t('login.email')}<input name="email" type="email" autoComplete="username" required maxLength="254" /></label>
					<label>{t('login.password')}<input name="password" type="password" autoComplete="current-password" required /></label>
					<button className="premium-button premium-button--primary" type="submit" disabled={submitting}>{submitting ? t('login.submitting') : t('login.submit')}</button>
					{error && <p className="project-links-dialog__status" role="alert">{error}</p>}
					{notice && <p className="project-links-dialog__status project-links-dialog__status--success" role="status" aria-live="polite">{notice}</p>}
				</form>
			</div>
		</dialog>
	)
}

export default AdminLoginDialog
