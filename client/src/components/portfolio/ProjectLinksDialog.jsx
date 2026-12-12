import { useEffect, useRef, useState } from 'react'
import { ExternalLink, GitBranch, Plus, Trash2, X } from 'lucide-react'
import { addCustomProject, getCustomProjects, removeCustomProject, subscribeToProjectUpdates } from '../../data/projectStorage.js'

function ProjectLinksDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const [customProjects, setCustomProjects] = useState([])
	const [status, setStatus] = useState('')
	const [submitting, setSubmitting] = useState(false)

	useEffect(() => {
		let active = true
		getCustomProjects()
			.then((projects) => {
				if (active) {
					setCustomProjects(projects)
					setStatus('')
				}
			})
			.catch((error) => { if (active) setStatus(error.message) })
		const unsubscribe = subscribeToProjectUpdates(() => {
			getCustomProjects()
				.then((projects) => setCustomProjects(projects))
				.catch((error) => setStatus(error.message))
		})
		return () => {
			active = false
			unsubscribe()
		}
	}, [])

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
		const project = Object.fromEntries(['title', 'url', 'githubUrl', 'summary', 'category'].map((key) => [key, formData.get(key).trim()]))
		setSubmitting(true)
		try {
			await addCustomProject(project)
			form.reset()
			setStatus('Project links added to Works.')
		} catch (error) {
			setStatus(error.message)
		} finally {
			setSubmitting(false)
		}
	}

	async function handleRemove(projectId) {
		try {
			await removeCustomProject(projectId)
			setStatus('Project removed.')
		} catch (error) {
			setStatus(error.message)
		}
	}

	return (
		<dialog className="project-links-dialog" ref={dialogRef} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
			<div className="project-links-dialog__content">
				<header className="project-links-dialog__header"><div><p>GitHub profile</p><h2>Add project links</h2><span>Add a deployed project and its GitHub repository.</span></div><button type="button" onClick={onClose} aria-label="Close project links"><X size={18} /></button></header>
				<form className="project-links-dialog__form" onSubmit={handleSubmit}>
					<div className="project-links-dialog__grid"><label>Project title<input name="title" required maxLength="100" placeholder="Project name" /></label><label>Category<input name="category" required maxLength="60" placeholder="Web Application" /></label></div>
					<label>Deployed project URL<input name="url" type="url" required placeholder="https://your-project.example.com" /></label>
					<label>GitHub repository URL<input name="githubUrl" type="url" required placeholder="https://github.com/username/repository" /></label>
					<label>Short description<textarea name="summary" required maxLength="280" rows="3" placeholder="What this project does" /></label>
					<button className="premium-button premium-button--primary" type="submit" disabled={submitting}><Plus size={15} /> {submitting ? 'Saving…' : 'Add project'}</button>
					<p className="project-links-dialog__status" role={status.includes('added') || status.includes('removed') ? 'status' : 'alert'}>{status}</p>
				</form>
				{customProjects.length > 0 && <section className="project-links-dialog__saved" aria-labelledby="saved-project-links-title"><h3 id="saved-project-links-title">Saved project links</h3>{customProjects.map((project) => <article key={project._id}><div><strong>{project.title}</strong><span>{project.category}</span></div><div><a href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title}`}><ExternalLink size={14} /></a><a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title} GitHub repository`}><GitBranch size={14} /></a><button type="button" onClick={() => handleRemove(project._id)} aria-label={`Remove ${project.title}`}><Trash2 size={14} /></button></div></article>)}</section>}
			</div>
		</dialog>
	)
}

export default ProjectLinksDialog
