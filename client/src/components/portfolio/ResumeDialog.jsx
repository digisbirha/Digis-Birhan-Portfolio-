import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Copy, Mail, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import portfolioData from '../../data/portfolioData.js'

function ResumeDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const [copyStatus, setCopyStatus] = useState('')
	const [downloadStatus, setDownloadStatus] = useState('Download PDF')
	const profile = portfolioData.profile[0]
	const resume = portfolioData.resume[0]
	const projects = portfolioData.project.slice(0, 4)
	const skills = portfolioData.skill.flatMap((entry) => entry.tags)

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (open && !dialog.open) dialog.showModal()
		if (!open && dialog.open) dialog.close()
	}, [open])

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(profile.email)
			setCopyStatus('Email copied')
		} catch {
			setCopyStatus(profile.email)
		}
	}

	return (
		<dialog className="resume-dialog" ref={dialogRef} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
			<div className="resume-dialog__content">
				<header className="resume-dialog__header">
					<div><p>Resume / CV</p><h2>{profile.title}</h2><span>Full-Stack Web Developer &amp; Mobile Application Developer</span></div>
					<button type="button" onClick={onClose} aria-label="Close resume"><X size={18} /></button>
				</header>
				<p className="resume-dialog__summary">{resume.summary}</p>
				<div className="resume-dialog__email"><Mail size={15} /><span>{profile.email}</span><button type="button" onClick={copyEmail} aria-label="Copy email"><Copy size={15} /></button></div>
				<section className="resume-dialog__preview" aria-label="Resume preview">
					<div className="resume-dialog__preview-heading"><div><p>Resume preview</p><h3>Experience &amp; Skills</h3></div><span>Digis_Birhan_Resume.pdf</span></div>
					<div className="resume-dialog__preview-grid">
						<section><p>Selected project experience</p>{projects.map((project) => <article key={project._id}><h4>{project.title}</h4><span>{project.summary}</span>{project.tags?.length > 0 && <small>{project.tags.join(' · ')}</small>}</article>)}</section>
						<section><p>Technical skills</p><div className="resume-dialog__skills">{skills.map((skill, index) => <span key={`${skill}-${index}`}>{skill}</span>)}</div></section>
					</div>
				</section>
				<footer className="resume-dialog__actions">
					<a className="premium-button premium-button--primary" href="/Digis_Birhan_Resume.pdf" download="Digis_Birhan_Resume.pdf" onClick={() => setDownloadStatus('PDF downloaded')}><ArrowDownToLine size={16} /> {downloadStatus}</a>
					<button type="button" onClick={copyEmail}><Copy size={15} /> {copyStatus || 'Copy email'}</button>
					<Link to="/contact" onClick={onClose}><Mail size={15} /> Contact me <ArrowRight size={13} /></Link>
					<button type="button" onClick={onClose}>Close</button>
				</footer>
			</div>
		</dialog>
	)
}

export default ResumeDialog
