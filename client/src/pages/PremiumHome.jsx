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
import useTheme from '../hooks/useTheme.js'

function PremiumHome() {
	const { lightMode } = useTheme()
	const [selected, setSelected] = useState(null)
	const [profile, setProfile] = useState(getStoredProfile)
	const [projects, setProjects] = useState(portfolioData.project)
	const [projectsError, setProjectsError] = useState('')
	const dialogRef = useRef(null)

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
			.catch((error) => { if (active) setProjectsError(error.code === 'API_UNAVAILABLE' ? 'Saved project links are temporarily unavailable.' : error.message) })
		refreshProjects()
		const unsubscribe = subscribeToProjectUpdates(refreshProjects)
		return () => {
			active = false
			unsubscribe()
		}
	}, [])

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
					<p className="premium-eyebrow">Computer Science Student • Developer</p>
					<h1 id="premium-home-title">{profile.title}</h1>
					<p className="premium-hero__role">Full-Stack Web Developer <span>&amp;</span> Mobile Application Developer</p>
					<p className="premium-hero__summary">{profile.summary}</p>
					<div className="premium-hero__actions">
						<Link className="premium-button premium-button--primary" to="/projects">View my work <ArrowRight size={16} /></Link>
						<Link className="premium-button premium-button--outline" to="/contact">Let's talk <Mail size={16} /></Link>
					</div>
					<div className="premium-hero__facts">
						<span><MapPin size={14} /> Mekdela Amba University</span>
						<span><Phone size={14} /> {profile.phone}</span>
						<span><Code2 size={14} /> MERN &amp; Flutter</span>
					</div>
				</div>
				<div className="premium-hero__visual">
					<div className="premium-hero__portrait"><img src={profile.photo} alt={profile.photoAlt || profile.title} /></div>
					<div className="premium-hero__badge"><Smartphone size={18} /><span>Web &amp; mobile development</span></div>
				</div>
			</section>

			<section className="premium-section premium-about" id="about" aria-labelledby="about-title">
				<SectionHeading id="about-title" eyebrow="About me" title="A practical developer with a clear purpose." description="My work connects Computer Science foundations with responsive web and mobile experiences." />
				<div className="premium-about__grid">
					<div className="premium-about__lead"><p>{profile.summary}</p><p>I am focused on learning, building, and improving practical solutions through full-stack web development, mobile application development, database design, and responsive interfaces.</p></div>
					<div className="premium-about__facts">
						<div><span>01</span><h3>Academic foundation</h3><p>Computer Science at Mekdela Amba University.</p></div>
						<div><span>02</span><h3>Development focus</h3><p>Web applications, mobile experiences, databases, and APIs.</p></div>
						<div><span>03</span><h3>Working approach</h3><p>Clear interfaces, useful functionality, and thoughtful problem solving.</p></div>
					</div>
				</div>
			</section>

			<section className="premium-section premium-skills" id="skills" aria-labelledby="skills-title">
				<SectionHeading id="skills-title" eyebrow="Technical skills" title="Tools I use to build." description="A focused overview of my full-stack, frontend, mobile, database, and integration skills." action={<Link className="premium-text-link" to="/skills">Explore skills <ArrowRight size={15} /></Link>} />
				<div className="premium-skills__grid">{portfolioData.skill.map((entry) => <PortfolioCard key={entry._id} entry={entry} kind="skill" onSelect={setSelected} />)}</div>
			</section>

			<section className="premium-section premium-projects" id="projects" aria-labelledby="projects-title">
				<SectionHeading id="projects-title" eyebrow="Selected work" title="Projects with purpose." description="A concise view of the portfolio work currently represented here." action={<Link className="premium-text-link" to="/projects">All projects <ArrowRight size={15} /></Link>} />
				<div className="premium-projects__grid">{projects.map((entry, index) => <PortfolioCard key={entry._id} entry={{ ...entry, number: `0${index + 1}` }} kind="project" onSelect={setSelected} />)}</div>
				{projectsError && <p role="alert">Could not load saved project links: {projectsError}</p>}
			</section>

			<section className="premium-section premium-journey" id="journey" aria-labelledby="journey-title">
				<SectionHeading id="journey-title" eyebrow="Journey" title="Education, experience & research." description="The academic and practical areas that shape my development path." />
				<div className="premium-journey__grid">
					<article><GraduationCap size={22} /><p>Education</p><h3>{portfolioData.education[0].title}</h3><span>{portfolioData.education[0].organization}</span><Link to="/education">View education <ArrowRight size={14} /></Link></article>
					<article><Code2 size={22} /><p>Experience</p><h3>{portfolioData.experience[0].title}</h3><span>{portfolioData.experience[0].organization}</span><Link to="/experience">View experience <ArrowRight size={14} /></Link></article>
					<article><Smartphone size={22} /><p>Research</p><h3>{portfolioData.research[0].title}</h3><span>{portfolioData.research[0].category}</span><Link to="/research">View research <ArrowRight size={14} /></Link></article>
				</div>
			</section>

			<PortfolioAssistant projects={projects} />

			<section className="premium-contact-cta" aria-labelledby="premium-contact-title">
				<div><p>Have a project or opportunity?</p><h2 id="premium-contact-title">Let's build something useful.</h2></div>
				<Link className="premium-button premium-button--primary" to="/contact">Contact me <ArrowRight size={16} /></Link>
			</section>

			<dialog className="premium-dialog" ref={dialogRef} onCancel={() => setSelected(null)} onClick={(event) => { if (event.target === event.currentTarget) setSelected(null) }}>
				{selected && <div><button type="button" onClick={() => setSelected(null)} aria-label="Close details">×</button><p className="premium-eyebrow">{selected.category || 'Portfolio'}</p><h2>{selected.title}</h2>{selected.organization && <p>{selected.organization}</p>}{selected.date && <time>{selected.date}</time>}{selected.summary && <p>{selected.summary}</p>}{selected.tags?.length > 0 && <div className="premium-tags">{selected.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}</div>}
			</dialog>
			<Footer />
		</main>
	)
}

export default PremiumHome
