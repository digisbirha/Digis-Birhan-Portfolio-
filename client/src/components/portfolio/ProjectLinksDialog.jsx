import { useEffect, useRef, useState } from 'react'
import { ExternalLink, GitBranch, Plus, Trash2, X } from 'lucide-react'
import { addCustomProject, getCustomProjects, removeCustomProject, subscribeToProjectUpdates } from '../../data/projectStorage.js'
import { localizeEntry } from '../../data/localize.js'
import useLanguage from '../../hooks/useLanguage.js'
import { localizedFirebaseError } from '../../services/localizedFirebaseError.js'

function ProjectLinksDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const [customProjects, setCustomProjects] = useState([])
	const [status, setStatus] = useState('')
	const [statusType, setStatusType] = useState('alert')
	const [submitting, setSubmitting] = useState(false)
	const { language, t } = useLanguage()

	useEffect(() => {
		let active = true
		getCustomProjects()
			.then((projects) => {
				if (active) {
					setCustomProjects(projects)
					setStatus('')
				}
			})
			.catch((error) => {
				if (active) {
					setStatus(localizedFirebaseError(error, t))
					setStatusType('alert')
				}
			})
		const unsubscribe = subscribeToProjectUpdates(() => {
			getCustomProjects()
				.then((projects) => setCustomProjects(projects))
				.catch((error) => {
					setStatus(localizedFirebaseError(error, t))
					setStatusType('alert')
				})
		})
		return () => {
			active = false
			unsubscribe()
		}
	}, [t])

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	async function handleSubmit(event) {
		event.preventDefault()
		const form = event.currentTarget
		const formData = new FormData(form)
		const project = Object.fromEntries(['title', 'titleAm', 'url', 'githubUrl', 'summary', 'summaryAm', 'category', 'categoryAm'].map((key) => [key, formData.get(key).trim()]))
		setSubmitting(true)
		try {
			await addCustomProject(project)
			form.reset()
			setStatus(t('projects.added'))
			setStatusType('status')
		} catch (error) {
			setStatus(localizedFirebaseError(error, t))
			setStatusType('alert')
		} finally {
			setSubmitting(false)
		}
	}

	async function handleRemove(projectId) {
		try {
			await removeCustomProject(projectId)
			setStatus(t('projects.removed'))
			setStatusType('status')
		} catch (error) {
			setStatus(localizedFirebaseError(error, t))
			setStatusType('alert')
		}
	}

	return (
		<dialog className="project-links-dialog" ref={dialogRef} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
			<div className="project-links-dialog__content">
				<header className="project-links-dialog__header"><div><p>{t('projects.editorEyebrow')}</p><h2>{t('projects.editorTitle')}</h2><span>{t('projects.editorDescription')}</span></div><button type="button" onClick={onClose} aria-label={t('projects.close')}><X size={18} /></button></header>
				<form className="project-links-dialog__form" onSubmit={handleSubmit}>
					<div className="project-links-dialog__grid"><label>{t('projects.title')} ({t('projects.english')})<input name="title" required maxLength="100" placeholder={t('projects.titlePlaceholderEn')} /></label><label>{t('projects.title')} ({t('projects.amharic')})<input name="titleAm" required maxLength="100" placeholder={t('projects.titlePlaceholderAm')} /></label></div>
					<div className="project-links-dialog__grid"><label>{t('projects.category')} ({t('projects.english')})<input name="category" required maxLength="60" placeholder={t('projects.categoryPlaceholderEn')} /></label><label>{t('projects.category')} ({t('projects.amharic')})<input name="categoryAm" required maxLength="60" placeholder={t('projects.categoryPlaceholderAm')} /></label></div>
					<label>{t('projects.deployUrl')}<input name="url" type="url" required placeholder="https://your-project.example.com" /></label>
					<label>{t('projects.githubUrl')}<input name="githubUrl" type="url" required placeholder="https://github.com/username/repository" /></label>
					<div className="project-links-dialog__grid"><label>{t('projects.summary')} ({t('projects.english')})<textarea name="summary" required maxLength="280" rows="3" placeholder={t('projects.summaryPlaceholderEn')} /></label><label>{t('projects.summary')} ({t('projects.amharic')})<textarea name="summaryAm" required maxLength="280" rows="3" placeholder={t('projects.summaryPlaceholderAm')} /></label></div>
					<button className="premium-button premium-button--primary" type="submit" disabled={submitting}><Plus size={15} /> {submitting ? t('projects.saving') : t('projects.add')}</button>
					<p className="project-links-dialog__status" role={statusType}>{status}</p>
				</form>
				{customProjects.length > 0 && <section className="project-links-dialog__saved" aria-labelledby="saved-project-links-title"><h3 id="saved-project-links-title">{t('projects.saved')}</h3>{customProjects.map((project) => {
					const localizedProject = localizeEntry(project, language)
					return <article key={project._id}><div><strong>{localizedProject.title}</strong><span>{localizedProject.category}</span></div><div><a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${t('projects.openProject')} ${localizedProject.title}`}><ExternalLink size={14} /></a><a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t('projects.openGithub')} ${localizedProject.title}`}><GitBranch size={14} /></a><button type="button" onClick={() => handleRemove(project._id)} aria-label={`${t('projects.remove')} ${localizedProject.title}`}><Trash2 size={14} /></button></div></article>
				})}</section>}
			</div>
		</dialog>
	)
}

export default ProjectLinksDialog
