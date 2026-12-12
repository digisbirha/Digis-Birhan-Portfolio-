import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Copy, Mail, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import portfolioData from '../../data/portfolioData.js'
import { localizeEntry } from '../../data/localize.js'
import useLanguage from '../../hooks/useLanguage.js'

function ResumeDialog({ open, onClose }) {
	const dialogRef = useRef(null)
	const [copyStatus, setCopyStatus] = useState('')
	const [downloaded, setDownloaded] = useState(false)
	const { language, t } = useLanguage()
	const profile = localizeEntry(portfolioData.profile[0], language)
	const resume = localizeEntry(portfolioData.resume[0], language)
	const projects = portfolioData.project.slice(0, 4).map((project) => localizeEntry(project, language))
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
			setCopyStatus(t('resume.emailCopied'))
		} catch {
			setCopyStatus(profile.email)
		}
	}

	return (
		<dialog className="resume-dialog" ref={dialogRef} onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
			<div className="resume-dialog__content">
				<header className="resume-dialog__header">
					<div><p>{t('resume.header')}</p><h2>{profile.title}</h2><span>{t('resume.role')}</span></div>
					<button type="button" onClick={onClose} aria-label={t('resume.close')}><X size={18} /></button>
				</header>
				<p className="resume-dialog__summary">{resume.summary}</p>
				<div className="resume-dialog__email"><Mail size={15} /><span>{profile.email}</span><button type="button" onClick={copyEmail} aria-label={t('contact.email')}><Copy size={15} /></button></div>
				<section className="resume-dialog__preview" aria-label={t('resume.preview')}>
					<div className="resume-dialog__preview-heading"><div><p>{t('resume.preview')}</p><h3>{t('resume.experienceSkills')}</h3></div><span>Digis_Birhan_Resume.pdf</span></div>
					<div className="resume-dialog__preview-grid">
						<section><p>{t('resume.selectedProjects')}</p>{projects.map((project) => <article key={project._id}><h4>{project.title}</h4><span>{project.summary}</span>{project.tags?.length > 0 && <small>{project.tags.join(' · ')}</small>}</article>)}</section>
						<section><p>{t('resume.technicalSkills')}</p><div className="resume-dialog__skills">{skills.map((skill, index) => <span key={`${skill}-${index}`}>{skill}</span>)}</div></section>
					</div>
				</section>
				<footer className="resume-dialog__actions">
					<a className="premium-button premium-button--primary" href="/Digis_Birhan_Resume.pdf" download="Digis_Birhan_Resume.pdf" onClick={() => setDownloaded(true)}><ArrowDownToLine size={16} /> {downloaded ? t('resume.downloaded') : t('resume.download')}</a>
					<button type="button" onClick={copyEmail}><Copy size={15} /> {copyStatus || t('resume.copyEmail')}</button>
					<Link to="/contact" onClick={onClose}><Mail size={15} /> {t('resume.contact')} <ArrowRight size={13} /></Link>
					<button type="button" onClick={onClose}>{t('resume.closeAction')}</button>
				</footer>
			</div>
		</dialog>
	)
}

export default ResumeDialog
