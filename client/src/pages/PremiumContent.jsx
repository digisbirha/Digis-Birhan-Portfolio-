import { useEffect, useRef, useState } from 'react'
import { ArrowDownToLine, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import PortfolioCard from '../components/portfolio/PortfolioCard.jsx'
import ResumeDialog from '../components/portfolio/ResumeDialog.jsx'
import portfolioData from '../data/portfolioData.js'
import { getCustomProjects, subscribeToProjectUpdates } from '../data/projectStorage.js'
import useTheme from '../hooks/useTheme.js'

const pageDetails = {
	about: { eyebrow: 'About', title: 'A clear background and a practical focus.', description: 'Computer Science student focused on useful web and mobile software.' },
	education: { eyebrow: 'Education', title: 'My academic foundation.', description: 'Computer Science studies at Mekdela Amba University.' },
	experience: { eyebrow: 'Experience', title: 'Practical development experience.', description: 'Hands-on project work and continuous learning.' },
	skills: { eyebrow: 'Skills', title: 'A focused technology toolkit.', description: 'Full-stack, frontend, mobile, database, and integration skills.' },
	projects: { eyebrow: 'Projects', title: 'Selected work and portfolio projects.', description: 'A concise view of the work represented in this portfolio.' },
	research: { eyebrow: 'Research', title: 'Areas of academic and technical interest.', description: 'Research interests that guide continued learning.' },
	resume: { eyebrow: 'Resume', title: 'Digis Birhan — professional overview.', description: 'Computer Science student, full-stack web developer, and mobile application developer.' },
}

function PremiumContent({ kind }) {
	const { lightMode } = useTheme()
	const detail = pageDetails[kind] || pageDetails.about
	const [selected, setSelected] = useState(null)
	const [resumeOpen, setResumeOpen] = useState(false)
	const [projects, setProjects] = useState(portfolioData.project)
	const [projectsError, setProjectsError] = useState('')
	const dialogRef = useRef(null)
	const profile = portfolioData.profile[0]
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
			.catch((error) => { if (active) setProjectsError(error.code === 'API_UNAVAILABLE' ? 'Saved project links are temporarily unavailable.' : error.message) })
		refreshProjects()
		const unsubscribe = subscribeToProjectUpdates(refreshProjects)
		return () => {
			active = false
			unsubscribe()
		}
	}, [kind])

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
				{kind === 'resume' && <div className="premium-page-hero__actions"><button className="premium-button premium-button--primary" type="button" onClick={() => setResumeOpen(true)}>View resume <ArrowRight size={16} /></button><button className="premium-button premium-button--outline" type="button" onClick={() => window.print()}><ArrowDownToLine size={16} /> Print / save PDF</button></div>}
			</section>

			{kind === 'about' ? <section className="premium-section premium-about-page">
				<div className="premium-about__grid">
					<div className="premium-about__lead"><p>{profile.summary}</p><p>I am a Computer Science student at Mekdela Amba University, developing practical skills in full-stack web development, mobile application development, responsive design, databases, and API integration.</p></div>
					<div className="premium-about__facts">
						<div><span>Identity</span><h3>{profile.category}</h3></div>
						<div><span>University</span><h3>{profile.location}</h3></div>
						<div><span>Focus</span><h3>Web, mobile, databases &amp; integration</h3></div>
					</div>
				</div>
				<Link className="premium-button premium-button--primary" to="/contact">Contact Digis <ArrowRight size={16} /></Link>
			</section> : <section className="premium-section premium-content-grid">
				{entries.length > 0 ? entries.map((entry) => <PortfolioCard key={entry._id} entry={entry} kind={kind === 'skills' ? 'skill' : kind === 'projects' ? 'project' : kind} onSelect={kind === 'resume' ? () => setResumeOpen(true) : setSelected} />) : <p>No content available.</p>}
				{kind === 'projects' && projectsError && <p role="alert">Could not load saved project links: {projectsError}</p>}
			</section>}

			<ResumeDialog open={resumeOpen} onClose={() => setResumeOpen(false)} />
			<dialog className="premium-dialog" ref={dialogRef} onCancel={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
				{selected && <div><button type="button" onClick={() => setSelected(null)} aria-label="Close details">×</button><p className="premium-eyebrow">{selected.category || detail.eyebrow}</p><h2>{selected.title}</h2>{selected.organization && <p>{selected.organization}</p>}{selected.date && <time>{selected.date}</time>}{selected.summary && <p>{selected.summary}</p>}{selected.tags?.length > 0 && <div className="premium-tags">{selected.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div>}
			</dialog>
			<Footer />
		</main>
	)
}

export default PremiumContent
