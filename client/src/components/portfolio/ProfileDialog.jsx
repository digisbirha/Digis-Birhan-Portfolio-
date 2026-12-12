import { useEffect, useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { getStoredProfile, saveStoredProfile } from '../../data/profileStorage.js'
import useLanguage from '../../hooks/useLanguage.js'

function ProfileDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const fileRef = useRef(null)
	const [profile, setProfile] = useState(getStoredProfile)
	const [photoError, setPhotoError] = useState('')
	const { t } = useLanguage()

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	function handleClose() {
		setProfile(getStoredProfile())
		setPhotoError('')
		onClose()
	}

	function handlePhoto(event) {
		const file = event.target.files?.[0]
		if (!file) return
		if (!file.type.startsWith('image/')) {
			setPhotoError(t('profile.invalidPhoto'))
			return
		}
		if (file.size > 3 * 1024 * 1024) {
			setPhotoError(t('profile.largePhoto'))
			return
		}
		const reader = new FileReader()
		reader.onload = () => {
			setProfile((current) => ({ ...current, photo: reader.result, photoAlt: current.title }))
			setPhotoError('')
		}
		reader.readAsDataURL(file)
	}

	function handleSubmit(event) {
		event.preventDefault()
		const formData = new FormData(event.currentTarget)
		const title = formData.get('title').trim()
		const phone = formData.get('phone').trim()
		const summary = formData.get('summary').trim()
		const summaryAm = formData.get('summaryAm').trim()
		if (!title || !phone || !summary || !summaryAm) return
		if (!saveStoredProfile({ ...profile, title, phone, summary, summaryAm, photoAlt: title })) {
			setPhotoError(t('profile.saveError'))
			return
		}
		handleClose()
	}

	return (
		<dialog className="profile-dialog" ref={dialogRef} onCancel={handleClose} onClick={(event) => { if (event.target === event.currentTarget) handleClose() }}>
			<form className="profile-dialog__content" onSubmit={handleSubmit}>
				<header className="profile-dialog__header"><div><p>{t('profile.title')}</p><h2>{t('profile.title')}</h2></div><button type="button" onClick={handleClose} aria-label={t('profile.close')}><X size={18} /></button></header>
				<div className="profile-dialog__body">
					<div className="profile-dialog__photo-row"><div className="profile-dialog__photo"><img src={profile.photo} alt={profile.photoAlt || profile.title} /><button type="button" onClick={() => fileRef.current?.click()} aria-label={t('profile.choosePhoto')}><Camera size={15} /></button></div><div><strong>{t('profile.picture')}</strong><p>{t('profile.pictureHelp')}</p><button type="button" onClick={() => fileRef.current?.click()}>{t('profile.choosePhoto')}</button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhoto} hidden />{photoError && <span role="alert">{photoError}</span>}</div></div>
					<label>{t('profile.fullName')}<input name="title" value={profile.title} onChange={(event) => setProfile((current) => ({ ...current, title: event.target.value }))} required maxLength="80" /></label>
					<label>{t('profile.phone')}<input name="phone" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} required maxLength="30" /></label>
					<label>{t('profile.bio')} ({t('profile.english')})<textarea name="summary" value={profile.summary} onChange={(event) => setProfile((current) => ({ ...current, summary: event.target.value }))} required maxLength="500" rows="4" /></label>
					<label>{t('profile.bio')} ({t('profile.amharic')})<textarea name="summaryAm" value={profile.summaryAm || ''} onChange={(event) => setProfile((current) => ({ ...current, summaryAm: event.target.value }))} required maxLength="500" rows="4" /></label>
				</div>
				<footer className="profile-dialog__actions"><button type="button" onClick={handleClose}>{t('profile.cancel')}</button><button className="premium-button premium-button--primary" type="submit">{t('profile.save')}</button></footer>
			</form>
		</dialog>
	)
}

export default ProfileDialog
