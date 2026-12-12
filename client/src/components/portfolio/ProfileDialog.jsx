import { useEffect, useRef, useState } from 'react'
import { Camera, X } from 'lucide-react'
import { getStoredProfile, saveStoredProfile } from '../../data/profileStorage.js'

function ProfileDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const fileRef = useRef(null)
	const [profile, setProfile] = useState(getStoredProfile)
	const [photoError, setPhotoError] = useState('')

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
			setPhotoError('Choose a valid image file.')
			return
		}
		if (file.size > 3 * 1024 * 1024) {
			setPhotoError('Choose an image smaller than 3 MB.')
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
		if (!title || !phone || !summary) return
		if (!saveStoredProfile({ ...profile, title, phone, summary, photoAlt: title })) {
			setPhotoError('Could not save the profile. Choose a smaller photo and try again.')
			return
		}
		handleClose()
	}

	return (
		<dialog className="profile-dialog" ref={dialogRef} onCancel={handleClose} onClick={(event) => { if (event.target === event.currentTarget) handleClose() }}>
			<form className="profile-dialog__content" onSubmit={handleSubmit}>
				<header className="profile-dialog__header"><div><p>Profile</p><h2>Edit Profile</h2></div><button type="button" onClick={handleClose} aria-label="Close profile editor"><X size={18} /></button></header>
				<div className="profile-dialog__body">
					<div className="profile-dialog__photo-row"><div className="profile-dialog__photo"><img src={profile.photo} alt={profile.photoAlt || profile.title} /><button type="button" onClick={() => fileRef.current?.click()} aria-label="Choose profile photo"><Camera size={15} /></button></div><div><strong>Profile picture</strong><p>Choose a clear portrait. JPG or PNG, up to 3 MB.</p><button type="button" onClick={() => fileRef.current?.click()}>Choose a photo</button><input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhoto} hidden />{photoError && <span role="alert">{photoError}</span>}</div></div>
					<label>Full name<input name="title" value={profile.title} onChange={(event) => setProfile((current) => ({ ...current, title: event.target.value }))} required maxLength="80" /></label>
					<label>Phone number<input name="phone" value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} required maxLength="30" /></label>
					<label>Bio<textarea name="summary" value={profile.summary} onChange={(event) => setProfile((current) => ({ ...current, summary: event.target.value }))} required maxLength="500" rows="4" /></label>
				</div>
				<footer className="profile-dialog__actions"><button type="button" onClick={handleClose}>Cancel</button><button className="premium-button premium-button--primary" type="submit">Save changes</button></footer>
			</form>
		</dialog>
	)
}

export default ProfileDialog
