import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Code2, GraduationCap, Mail, MapPin, Phone, Smartphone } from 'lucide-react'
import { Link } from 'react-router-dom'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import PortfolioCard from '../components/portfolio/PortfolioCard.jsx'
import PortfolioAssistant from '../components/portfolio/PortfolioAssistant.jsx'
import SectionHeading from '../components/portfolio/SectionHeading.jsx'
import portfolioData from '../data/portfolioData.js'
import { getStoredProfile, subscribeToProfileUpdates } from '../data/profileStorage.js'
import { getCustomProjects, subscribeToProjectUpdates } from '../data/projectStorage.js'
import { localizeEntry } from '../data/localize.js'
import useLanguage from '../hooks/useLanguage.js'
import useTheme from '../hooks/useTheme.js'
import { localizedFirebaseError } from '../services/localizedFirebaseError.js'

function PremiumHome() {
	const { lightMode } = useTheme()
	const { language, t } = useLanguage()
	const [selected, setSelected] = useState(null)
	const [profile, setProfile] = useState(getStoredProfile)
	const [projects, setProjects] = useState(portfolioData.project)
	const [projectsError, setProjectsError] = useState('')
	const dialogRef = useRef(null)
	const displayProfile = localizeEntry(profile, language)

	useEffect(() => subscribeToProfileUpdates(() => setProfile(getStoredProfile())), [])
	useEffect(() => {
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
	}, [t])

	useEffect(() => {
		const dialog = dialogRef.current
		if (!dialog) return
		if (selected && !dialog.open) dialog.showModal()
		if (!selected && dialog.open) dialog.close()
	}, [selected])

	return (
		<main className={`portfolio premium-page${lightMode ? ' premium-page--light' : ''}`}>
			<Header />
			<section className="premium-hero" aria-labelledby="premium-home-title">
				<div className="premium-hero__copy">
					<p className="premium-eyebrow">{t('home.eyebrow')}</p>
					<h1 id="premium-home-title">{profile.title}</h1>
					<p className="premium-hero__role">{t('home.role')}</p>
					<p className="premium-hero__summary">{displayProfile.summary}</p>
					<div className="premium-hero__actions">
						<Link className="premium-button premium-button--primary" to="/projects">{t('home.viewWork')} <ArrowRight size={16} /></Link>
						<Link className="premium-button premium-button--outline" to="/contact">{t('home.letsTalk')} <Mail size={16} /></Link>
					</div>
					<div className="premium-hero__facts">
						<span><MapPin size={14} /> {displayProfile.location}</span>
						<span><Phone size={14} /> {profile.phone}</span>
						<span><Code2 size={14} /> MERN &amp; Flutter</span>
					</div>
				</div>
				<div className="premium-hero__visual">
					<div className="premium-hero__portrait"><img src={profile.photo} alt={profile.photoAlt || profile.title} /></div>
					<div className="premium-hero__badge"><Smartphone size={18} /><span>{t('home.webMobile')}</span></div>
				</div>
			</section>

			<section className="premium-section premium-about" id="about" aria-labelledby="about-title">
				<SectionHeading id="about-title" eyebrow={t('home.aboutEyebrow')} title={t('home.aboutTitle')} description={t('home.aboutDescription')} />
				<div className="premium-about__grid">
					<div className="premium-about__lead"><p>{displayProfile.summary}</p><p>{t('home.aboutBody')}</p></div>
					<div className="premium-about__facts">
						<div><span>01</span><h3>{t('home.academicFoundation')}</h3><p>{t('home.academicSummary')}</p></div>
						<div><span>02</span><h3>{t('home.developmentFocus')}</h3><p>{t('home.developmentSummary')}</p></div>
						<div><span>03</span><h3>{t('home.workingApproach')}</h3><p>{t('home.approachSummary')}</p></div>
					</div>
				</div>
			</section>

			<section className="premium-section premium-skills" id="skills" aria-labelledby="skills-title">
				<SectionHeading id="skills-title" eyebrow={t('home.skillsEyebrow')} title={t('home.skillsTitle')} description={t('home.skillsDescription')} action={<Link className="premium-text-link" to="/skills">{t('home.exploreSkills')} <ArrowRight size={15} /></Link>} />
				<div className="premium-skills__grid">{portfolioData.skill.map((entry) => <PortfolioCard key={entry._id} entry={entry} kind="skill" onSelect={setSelected} />)}</div>
			</section>

			<section className="premium-section premium-projects" id="projects" aria-labelledby="projects-title">
				<SectionHeading id="projects-title" eyebrow={t('home.projectsEyebrow')} title={t('home.projectsTitle')} description={t('home.projectsDescription')} action={<Link className="premium-text-link" to="/projects">{t('home.allProjects')} <ArrowRight size={15} /></Link>} />
				<div className="premium-projects__grid">{projects.map((entry, index) => <PortfolioCard key={entry._id} entry={{ ...entry, number: `0${index + 1}` }} kind="project" onSelect={setSelected} />)}</div>
				{projectsError && <p role="alert">{t('home.projectLoadError')} {projectsError}</p>}
			</section>

			<section className="premium-section premium-journey" id="journey" aria-labelledby="journey-title">
				<SectionHeading id="journey-title" eyebrow={t('home.journeyEyebrow')} title={t('home.journeyTitle')} description={t('home.journeyDescription')} />
				<div className="premium-journey__grid">
					<article><GraduationCap size={22} /><p>{t('home.education')}</p><h3>{localizeEntry(portfolioData.education[0], language).title}</h3><span>{localizeEntry(portfolioData.education[0], language).organization}</span><Link to="/education">{t('home.viewEducation')} <ArrowRight size={14} /></Link></article>
					<article><Code2 size={22} /><p>{t('home.experience')}</p><h3>{localizeEntry(portfolioData.experience[0], language).title}</h3><span>{localizeEntry(portfolioData.experience[0], language).organization}</span><Link to="/experience">{t('home.viewExperience')} <ArrowRight size={14} /></Link></article>
					<article><Smartphone size={22} /><p>{t('home.research')}</p><h3>{localizeEntry(portfolioData.research[0], language).title}</h3><span>{localizeEntry(portfolioData.research[0], language).category}</span><Link to="/research">{t('home.viewResearch')} <ArrowRight size={14} /></Link></article>
				</div>
			</section>

			<PortfolioAssistant projects={projects} />

			<section className="premium-contact-cta" aria-labelledby="premium-contact-title">
				<div><p>{t('home.contactEyebrow')}</p><h2 id="premium-contact-title">{t('home.contactTitle')}</h2></div>
				<Link className="premium-button premium-button--primary" to="/contact">{t('home.contactMe')} <ArrowRight size={16} /></Link>
			</section>

			<dialog className="premium-dialog" ref={dialogRef} onCancel={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
				{selected && <div><button type="button" onClick={() => setSelected(null)} aria-label={t('page.closeDetails')}>×</button><p className="premium-eyebrow">{selected.category || t('card.portfolio')}</p><h2>{selected.title}</h2>{selected.organization && <p>{selected.organization}</p>}{selected.date && <time>{selected.date}</time>}{selected.summary && <p>{selected.summary}</p>}{selected.tags?.length > 0 && <div className="premium-tags">{selected.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div>}
			</dialog>
			<Footer />
		</main>
	)
}

export default PremiumHome
