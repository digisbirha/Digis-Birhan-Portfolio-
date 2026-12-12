import { ArrowUpRight, Cpu, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

const quickLinks = [
	{ label: 'Home', href: '/' },
	{ label: 'Works', href: '/projects' },
	{ label: 'My services', href: '/experience' },
	{ label: 'Skills', href: '/skills' },
	{ label: 'Contact me', href: '/contact' },
]

const portfolioLinks = [
	{ label: 'Selected projects', href: '/projects' },
	{ label: 'Education', href: '/education' },
	{ label: 'Research', href: '/research' },
	{ label: 'Resume', href: '/resume' },
]

const socialLinks = [
	{ label: 'LinkedIn', href: 'https://linkedin.com/in/digisbirhan', text: 'in' },
	{ label: 'Email', href: 'mailto:digisbirhan21@gmail.com', icon: Mail },
]

function Footer() {
	const currentYear = new Date().getFullYear()

	return (
		<footer className="site-footer" id="contact">
			<section className="footer-cta" aria-labelledby="footer-cta-title">
				<div>
					<p>Have a project in mind?</p>
					<h2 id="footer-cta-title">Let's work together.</h2>
				</div>
				<Link className="footer-cta__button" to="/contact">Contact me <ArrowUpRight size={17} /></Link>
			</section>
			<div className="footer-main">
				<section className="footer-profile" aria-label="NovaTech Synergy">
					<Link className="brand brand--footer" to="/" aria-label="NovaTech Synergy home"><span className="brand__mark" aria-hidden="true"><Cpu size={21} /></span><span className="brand__text"><strong>NovaTech</strong><span>SYNERGY</span></span></Link>
					<p>Computer Science student building clear, useful software for the web and everyday problems.</p>
					<span className="footer-availability"><i /> Available for opportunities</span>
				</section>
				<nav className="footer-column" aria-label="Quick links"><h2>Quick links</h2><div className="footer-link-grid">{quickLinks.map(({ label, href }) => <Link to={href} key={label}>{label}</Link>)}</div></nav>
				<nav className="footer-column" aria-label="Portfolio"><h2>Portfolio</h2><div className="footer-resource-list">{portfolioLinks.map(({ label, href }) => <Link to={href} key={label}><ArrowUpRight size={12} />{label}</Link>)}</div></nav>
				<section className="footer-column footer-site-info" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title">Contact</h2><div className="footer-contact-links"><a href="tel:+251960886793"><Phone size={14} /> 0960886793</a><a href="mailto:digisbirhan21@gmail.com"><Mail size={14} /> digisbirhan21@gmail.com</a><Link to="/contact"><MapPin size={14} /> Mekdela Amba University</Link></div><div className="footer-socials" aria-label="Social profiles">{socialLinks.map(({ label, href, text, icon: Icon }) => <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} key={label}>{Icon ? <Icon size={15} /> : <span>{text}</span>}</a>)}</div></section>
			</div>
			<div className="footer-bottom"><span>© {currentYear} NovaTech Synergy. Created by Digis Birhan.</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Back to top <ArrowUpRight size={11} /></a></div>
		</footer>
	)
}

export default Footer
