import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Award, ExternalLink, FileText, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import AdminLoginDialog from '../components/portfolio/AdminLoginDialog.jsx'
import { addCertificate, getCertificates, removeCertificate, subscribeToCertificateUpdates } from '../data/certificateStorage.js'
import useLanguage from '../hooks/useLanguage.js'
import useTheme from '../hooks/useTheme.js'
import { isOwnerAccount } from '../services/firebase.js'
import { subscribeToAuth } from '../services/api.js'
import { localizedFirebaseError } from '../services/localizedFirebaseError.js'

const MAX_FILE_SIZE = 10 * 1024 * 1024
const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

function Certificates() {
	const { lightMode } = useTheme()
	const { language, t } = useLanguage()
	const [certificates, setCertificates] = useState([])
	const [owner, setOwner] = useState(false)
	const [loginOpen, setLoginOpen] = useState(false)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState('')
	const [status, setStatus] = useState('')
	const [statusType, setStatusType] = useState('status')

	const refreshCertificates = useCallback(async () => {
		try {
			setCertificates(await getCertificates())
			setError('')
		} catch (loadError) {
			setError(loadError.code === 'FIREBASE_NOT_CONFIGURED'
				? localizedFirebaseError(loadError, t)
				: t('certificates.loadFailed'))
		} finally {
			setLoading(false)
		}
	}, [t])

	useEffect(() => subscribeToAuth((user) => setOwner(isOwnerAccount(user)), (authError) => setError(localizedFirebaseError(authError, t))), [t])
	useEffect(() => {
		let active = true
		getCertificates()
			.then((items) => {
				if (active) {
					setCertificates(items)
					setError('')
				}
			})
			.catch((loadError) => {
				if (active) {
					setError(loadError.code === 'FIREBASE_NOT_CONFIGURED'
						? localizedFirebaseError(loadError, t)
						: t('certificates.loadFailed'))
				}
			})
			.finally(() => {
				if (active) setLoading(false)
			})
		const unsubscribe = subscribeToCertificateUpdates(refreshCertificates)
		return () => {
			active = false
			unsubscribe()
		}
	}, [refreshCertificates, t])

	async function handleSubmit(event) {
		event.preventDefault()
		const form = event.currentTarget
		const formData = new FormData(form)
		const file = formData.get('file')
		if (!formData.get('title').trim() || !formData.get('titleAm').trim()
			|| !formData.get('issuer').trim() || !formData.get('issuerAm').trim()) {
			setStatus(t('certificates.fieldsRequired'))
			setStatusType('error')
			return
		}
		if (file.size && (!ALLOWED_FILE_TYPES.includes(file.type) || file.size > MAX_FILE_SIZE)) {
			setStatus(t('certificates.invalidFile'))
			setStatusType('error')
			return
		}

		setSaving(true)
		setStatus('')
		try {
			await addCertificate({
				title: formData.get('title'),
				titleAm: formData.get('titleAm'),
				issuer: formData.get('issuer'),
				issuerAm: formData.get('issuerAm'),
				date: formData.get('date'),
				description: formData.get('description'),
				descriptionAm: formData.get('descriptionAm'),
			}, file.size ? file : null)
			form.reset()
			setStatus(t('certificates.savedMessage'))
			setStatusType('success')
		} catch (saveError) {
			setStatus(saveError.code === 'permission-denied' || saveError.code === 'storage/unauthorized'
				? t('certificates.permissionDenied')
				: saveError.code === 'FIREBASE_NOT_CONFIGURED'
					? localizedFirebaseError(saveError, t)
					: t('certificates.actionFailed'))
			setStatusType('error')
		} finally {
			setSaving(false)
		}
	}

	async function handleRemove(certificate) {
		setStatus('')
		try {
			await removeCertificate(certificate)
			setStatus(t('certificates.removedMessage'))
			setStatusType('success')
		} catch (removeError) {
			setStatus(removeError.code === 'permission-denied' || removeError.code === 'storage/unauthorized'
				? t('certificates.permissionDenied')
				: removeError.code === 'FIREBASE_NOT_CONFIGURED'
					? localizedFirebaseError(removeError, t)
					: t('certificates.actionFailed'))
			setStatusType('error')
		}
	}

	return (
		<main className={`portfolio premium-page${lightMode ? ' premium-page--light' : ''}`}>
			<Header />
			<section className="premium-page-hero" aria-labelledby="certificates-title">
				<Link className="premium-text-link" to="/projects"><ArrowLeft size={15} /> {t('nav.work')}</Link>
				<p className="premium-eyebrow">{t('certificates.eyebrow')}</p>
				<h1 id="certificates-title">{t('certificates.title')}</h1>
				<p>{t('certificates.description')}</p>
			</section>

			<section className="premium-section certificates-page" aria-label={t('certificates.eyebrow')}>
				<div className="certificates-page__intro">
					<p>{t('certificates.ownerOnly')}</p>
					{!owner && <button className="premium-button premium-button--outline" type="button" onClick={() => setLoginOpen(true)}>{t('certificates.signIn')}</button>}
				</div>

				{owner && <form className="certificates-form" onSubmit={handleSubmit}>
					<h2><Award size={20} /> {t('certificates.add')}</h2>
					<p>{t('certificates.uploadHelp')}</p>
					<div className="certificates-form__grid">
						<label>{t('certificates.titleLabel')} ({t('certificates.english')})<input name="title" required maxLength="120" /></label>
						<label>{t('certificates.titleAm')}<input name="titleAm" required maxLength="120" /></label>
						<label>{t('certificates.issuerLabel')} ({t('certificates.english')})<input name="issuer" required maxLength="120" /></label>
						<label>{t('certificates.issuerAm')}<input name="issuerAm" required maxLength="120" /></label>
						<label>{t('certificates.dateLabel')}<input name="date" type="date" required /></label>
						<label>{t('certificates.fileOptional')}<input name="file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" /></label>
						<label>{t('certificates.descriptionOptional')} ({t('certificates.english')})<textarea name="description" rows="3" maxLength="500" /></label>
						<label>{t('certificates.descriptionAm')}<textarea name="descriptionAm" rows="3" maxLength="500" /></label>
					</div>
					<button className="premium-button premium-button--primary" type="submit" disabled={saving}>{saving ? t('certificates.saving') : t('certificates.submit')}</button>
					{status && <p className={`certificates-form__status is-${statusType}`} role={statusType === 'error' ? 'alert' : 'status'}>{status}</p>}
				</form>}

				{error && <p className="certificates-page__error" role="alert">{error}</p>}
				{loading ? <p role="status">{t('certificates.loading')}</p> : certificates.length === 0
					? <p className="certificates-page__empty">{t('certificates.empty')}</p>
					: <div className="certificates-grid">{certificates.map((certificate) => {
						const title = language === 'am' ? certificate.titleAm : certificate.title
						const issuer = language === 'am' ? certificate.issuerAm : certificate.issuer
						const description = language === 'am' ? certificate.descriptionAm : certificate.description
						return <article className="certificate-card" key={certificate._id}>
							{certificate.fileType?.startsWith('image/') && <a className="certificate-card__image" href={certificate.fileUrl} target="_blank" rel="noreferrer"><img src={certificate.fileUrl} alt={title} loading="lazy" /></a>}
							<div className="certificate-card__body">
								<p>{issuer}</p>
								<h2>{title}</h2>
								{certificate.date && <time dateTime={certificate.date}>{certificate.date}</time>}
								{description && <p className="certificate-card__description">{description}</p>}
								<div className="certificate-card__actions">
									{certificate.fileUrl && <a href={certificate.fileUrl} target="_blank" rel="noreferrer">{certificate.fileType === 'application/pdf' ? <FileText size={15} /> : <ExternalLink size={15} />}{t('certificates.open')}</a>}
									{owner && <button type="button" onClick={() => handleRemove(certificate)} aria-label={`${t('certificates.remove')}: ${title}`}><Trash2 size={15} />{t('certificates.remove')}</button>}
								</div>
							</div>
						</article>
					})}</div>}
			</section>

			<AdminLoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={(user) => { setOwner(isOwnerAccount(user)); setLoginOpen(false) }} />
			<Footer />
		</main>
	)
}

export default Certificates
