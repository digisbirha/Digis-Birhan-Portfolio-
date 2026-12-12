import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight, Award } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import PortfolioCard from '../components/portfolio/PortfolioCard.jsx'
import ResumeDialog from '../components/portfolio/ResumeDialog.jsx'
import portfolioData from '../data/portfolioData.js'
import { getCustomProjects, subscribeToProjectUpdates } from '../data/projectStorage.js'
import { localizeEntry } from '../data/localize.js'
import useLanguage from '../hooks/useLanguage.js'
import useTheme from '../hooks/useTheme.js'
import { localizedFirebaseError } from '../services/localizedFirebaseError.js'

function PremiumContent({ kind }) {
	const { lightMode } = useTheme()
	const { language, t } = useLanguage()
	const pageKind = ['about', 'education', 'experience', 'skills', 'projects', 'research', 'resume'].includes(kind) ? kind : 'about'
	const detail = {
		eyebrow: t(`page.${pageKind}.eyebrow`),
		title: t(`page.${pageKind}.title`),
		description: t(`page.${pageKind}.description`),
	}
	const [selected, setSelected] = useState(null)
	const [resumeOpen, setResumeOpen] = useState(false)
	const [projects, setProjects] = useState(portfolioData.project)
	const [projectsError, setProjectsError] = useState('')
	const dialogRef = useRef(null)
	const profile = localizeEntry(portfolioData.profile[0], language)
	const dataKey = kind === 'skills' ? 'skill' : kind === 'projects' ? 'project' : kind
	const entries = kind === 'about' ? [] : kind === 'projects' ? projects : portfolioData[dataKey] || []

	useEffect(() => {
		if (kind !== 'projects') return undefined
		let active = true
		const refreshProjects = () => getCustomProjects()
			.then((customProjects) => {
				if (active) {
					setProjects([...portfolioData.project, ...customProjects])
					setProjectsError('')
				}
			})
			.catch((error) => { if (active) setProjectsError(error.code === 'API_UNAVAILABLE' ? t('page.projectsUnavailable') : localizedFirebaseError(error, t)) })
		refreshProjects()
		const unsubscribe = subscribeToProjectUpdates(refreshProjects)
		return () => {
			active = false
			unsubscribe()
		}
	}, [kind, t])

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (selected && !dialog.open) dialog.showModal()
		if (!selected && dialog.open) dialog.close()
	}, [selected])

	return (
		<main className={`portfolio premium-page${lightMode ? ' premium-page--light' : ''}${kind === 'projects' ? ' premium-page--projects' : ''}`}>
			<Header />
			<section className="premium-page-hero" aria-labelledby="premium-page-title">
				<p className="premium-eyebrow">{detail.eyebrow}</p>
				<h1 id="premium-page-title">{detail.title}</h1>
				<p>{detail.description}</p>
				{kind === 'resume' && <div className="premium-page-hero__actions"><button className="premium-button premium-button--primary" type="button" onClick={() => setResumeOpen(true)}>{t('page.resume.view')} <ArrowRight size={16} /></button><button className="premium-button premium-button--outline" type="button" onClick={() => window.print()}><ArrowDownToLine size={16} /> {t('page.resume.print')}</button></div>}
				{kind === 'projects' && <div className="premium-page-hero__actions"><Link className="premium-button premium-button--outline" to="/projects/certificates"><Award size={16} /> {t('works.certificates')} <ArrowRight size={16} /></Link></div>}
			</section>

			{kind === 'about' ? <section className="premium-section premium-about-page">
				<div className="premium-about__grid">
					<div className="premium-about__lead"><p>{profile.summary}</p><p>{t('page.about.body')}</p></div>
					<div className="premium-about__facts">
						<div><span>{t('page.about.identity')}</span><h3>{profile.category}</h3></div>
						<div><span>{t('page.about.university')}</span><h3>{profile.location}</h3></div>
						<div><span>{t('page.about.focus')}</span><h3>{t('page.about.focusValue')}</h3></div>
					</div>
				</div>
				<Link className="premium-button premium-button--primary" to="/contact">{t('page.about.contact')} <ArrowRight size={16} /></Link>
			</section> : <section className="premium-section premium-content-grid">
				{entries.length > 0 ? entries.map((entry) => <PortfolioCard key={entry._id} entry={entry} kind={kind === 'skills' ? 'skill' : kind === 'projects' ? 'project' : kind} onSelect={kind === 'resume' ? () => setResumeOpen(true) : setSelected} />) : <p>{t('page.empty')}</p>}
				{kind === 'projects' && projectsError && <p role="alert">{t('page.projects.error')} {projectsError}</p>}
			</section>}

			<ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} />
			<dialog className="premium-dialog" ref={dialogRef} onCancel={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
				{selected && <div><button type="button" onClick={() => setSelected(null)} aria-label={t('page.closeDetails')}>×</button><p className="premium-eyebrow">{selected.category || detail.eyebrow}</p><h2>{selected.title}</h2>{selected.organization && <p>{selected.organization}</p>}{selected.date && <time>{selected.date}</time>}{selected.summary && <p>{selected.summary}</p>}{selected.tags?.length > 0 && <div className="premium-tags">{selected.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div>}
			</dialog>
			<Footer />
		</main>
	)
}

export default PremiumContent
