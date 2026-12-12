import { ArrowUpRight, Cpu, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import useLanguage from '../../hooks/useLanguage.js'

const quickLinks = [
	{ key: 'nav.home', href: '/' },
	{ key: 'nav.work', href: '/projects' },
	{ key: 'nav.services', href: '/experience' },
	{ key: 'nav.skills', href: '/skills' },
	{ key: 'nav.contact', href: '/contact' },
]

const portfolioLinks = [
	{ key: 'home.allProjects', href: '/projects' },
	{ key: 'home.education', href: '/education' },
	{ key: 'home.research', href: '/research' },
	{ key: 'settings.resume', href: '/resume' },
]

function Footer() {
	const currentYear = new Date().getFullYear()
	const { t } = useLanguage()
	const socialLinks = [
		{ label: t('footer.linkedin'), href: 'https://linkedin.com/in/digisbirhan', text: 'in' },
		{ label: t('footer.email'), href: 'mailto:digisbirhan21@gmail.com', icon: Mail },
	]

	return (
		<footer className="site-footer" id="contact">
			<section className="footer-cta" aria-labelledby="footer-cta-title">
				<div>
					<p>{t('footer.ctaEyebrow')}</p>
					<h2 id="footer-cta-title">{t('footer.ctaTitle')}</h2>
				</div>
				<Link className="footer-cta__button" to="/contact">{t('footer.contact')} <ArrowUpRight size={17} /></Link>
			</section>
			<div className="footer-main">
				<section className="footer-profile" aria-label="NovaTech Synergy">
					<Link className="brand brand--footer" to="/" aria-label={`NovaTech Synergy ${t('nav.home')}`}><span className="brand__mark" aria-hidden="true"><Cpu size={21} /></span><span className="brand__text"><strong>NovaTech</strong><span>SYNERGY</span></span></Link>
					<p>{t('footer.description')}</p>
					<span className="footer-availability"><i /> {t('footer.available')}</span>
				</section>
				<nav className="footer-column" aria-label={t('footer.quickLinks')}><h2>{t('footer.quickLinks')}</h2><div className="footer-link-grid">{quickLinks.map(({ key, href }) => <Link to={href} key={key}>{t(key)}</Link>)}</div></nav>
				<nav className="footer-column" aria-label={t('footer.portfolio')}><h2>{t('footer.portfolio')}</h2><div className="footer-resource-list">{portfolioLinks.map(({ key, href }) => <Link to={href} key={key}><ArrowUpRight size={12} />{t(key)}</Link>)}</div></nav>
				<section className="footer-column footer-site-info" aria-labelledby="footer-contact-title"><h2 id="footer-contact-title">{t('footer.contactTitle')}</h2><div className="footer-contact-links"><a href="tel:+251960886793"><Phone size={14} /> 0960886793</a><a href="mailto:digisbirhan21@gmail.com"><Mail size={14} /> digisbirhan21@gmail.com</a><Link to="/contact"><MapPin size={14} /> {t('footer.university')}</Link></div><div className="footer-socials" aria-label={t('footer.contactTitle')}>{socialLinks.map(({ label, href, text, icon: Icon }) => <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} key={label}>{Icon ? <Icon size={15} /> : <span>{text}</span>}</a>)}</div></section>
			</div>
			<div className="footer-bottom"><span>© {currentYear} NovaTech Synergy. {t('footer.copyright')}</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>{t('footer.backToTop')} <ArrowUpRight size={11} /></a></div>
		</footer>
	)
}

export default Footer
