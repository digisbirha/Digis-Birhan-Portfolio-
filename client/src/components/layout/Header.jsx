import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Cpu, FolderKanban, GitBranch, Languages, LogIn, LogOut, Mail, Menu, Moon, Settings, Sun, X } from 'lucide-react'
import useTheme from '../../hooks/useTheme.js'
import useLanguage from '../../hooks/useLanguage.js'
import AdminLoginDialog from '../portfolio/AdminLoginDialog.jsx'
import ProjectLinksDialog from '../portfolio/ProjectLinksDialog.jsx'
import { apiRequest, subscribeToAuth } from '../../services/api.js'
import { isOwnerAccount, isOwnerEmail } from '../../services/firebase.js'
import { localizedFirebaseError } from '../../services/localizedFirebaseError.js'

const navItems = [
	{ label: 'nav.home', href: '/' },
	{ label: 'nav.work', href: '/projects' },
	{ label: 'nav.services', href: '/experience' },
	{ label: 'nav.skills', href: '/skills' },
	{ label: 'nav.contact', href: '/contact', contact: true },
]

function Header() {
	const [menuOpen, setMenuOpen] = useState(false)
	const [settingsOpen, setSettingsOpen] = useState(false)
	const [owner, setOwner] = useState(null)
	const [actionError, setActionError] = useState('')
	const [loginOpen, setLoginOpen] = useState(false)
	const [projectLinksOpen, setProjectLinksOpen] = useState(false)
	const settingsRef = useRef(null)
	const { lightMode, toggleTheme } = useTheme()
	const { language, setLanguage, t } = useLanguage()

	useEffect(() => {
		let active = true
		const unsubscribe = subscribeToAuth((user) => {
			if (!active) return
			if (!user) {
				setOwner(null)
				return
			}
			if (isOwnerAccount(user)) {
				setOwner({ uid: user.uid, email: user.email })
				return
			}
			if (isOwnerEmail(user)) {
				setOwner(null)
				setActionError(t('login.verifyOwner'))
				return
			}
			setOwner(null)
			setActionError(t('login.accessDenied'))
			apiRequest('/auth/logout', { method: 'POST' }).catch((error) => { if (active) setActionError(localizedFirebaseError(error, t)) })
		}, (error) => {
			if (active) {
				setOwner(null)
				setActionError(localizedFirebaseError(error, t))
			}
		})
		return () => {
			active = false
			unsubscribe()
		}
	}, [t])

	useEffect(() => {
		function handleEscape(event) {
			if (event.key === 'Escape') {
				setMenuOpen(false)
				setSettingsOpen(false)
			}
		}

		function handleOutsideClick(event) {
			if (settingsRef.current && !settingsRef.current.contains(event.target)) setSettingsOpen(false)
		}

		window.addEventListener('keydown', handleEscape)
		window.addEventListener('pointerdown', handleOutsideClick)
		return () => {
			window.removeEventListener('keydown', handleEscape)
			window.removeEventListener('pointerdown', handleOutsideClick)
		}
	}, [])

	function handleOwnerAccess() {
		setSettingsOpen(false)
		setActionError('')
		if (owner) setProjectLinksOpen(true)
		else setLoginOpen(true)
	}

	async function handleLogout() {
		try {
			await apiRequest('/auth/logout', { method: 'POST' })
			setOwner(null)
			setProjectLinksOpen(false)
			setActionError('')
		} catch (error) {
			setActionError(localizedFirebaseError(error, t))
		}
		setSettingsOpen(false)
	}

	return (
		<header className="site-header">
			<Link className="brand" to="/" aria-label={`NovaTech Synergy ${t('nav.home')}`} onClick={() => setMenuOpen(false)}>
				<span className="brand__mark" aria-hidden="true"><Cpu size={21} /></span>
				<span className="brand__text"><strong>NovaTech</strong><span>SYNERGY</span></span>
			</Link>
			<button className="mobile-menu" type="button" aria-label={t('nav.main')} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen(!menuOpen)}>
				{menuOpen ? <X size={19} /> : <Menu size={19} />}
			</button>
			<nav id="primary-navigation" className={`main-nav${menuOpen ? ' main-nav--open' : ''}`} aria-label={t('nav.main')}>
				{navItems.map((item) => (
					<NavLink
						key={item.href}
						to={item.href}
						end={item.href === '/'}
						className={({ isActive }) => `${isActive ? 'is-active' : ''}${item.contact ? ' main-nav__contact' : ''}`}
						onClick={() => setMenuOpen(false)}
					>
						{t(item.label)}
					</NavLink>
				))}
			</nav>
			<div className="premium-settings" ref={settingsRef}>
				<button className="premium-settings__trigger" type="button" onClick={() => setSettingsOpen(!settingsOpen)} aria-expanded={settingsOpen} aria-controls="portfolio-settings" aria-label={t('settings.open')}>
					<Settings size={18} />
				</button>
				{settingsOpen && <aside className="premium-settings__panel" id="portfolio-settings" aria-label={t('settings.title')}>
					<div className="premium-settings__heading"><div><span>{t('settings.title')}</span><p>{t('settings.subtitle')}</p></div><button type="button" onClick={() => setSettingsOpen(false)} aria-label={t('settings.close')}><X size={16} /></button></div>
					<section className="premium-settings__section" aria-labelledby="settings-appearance-title"><h2 id="settings-appearance-title">{t('settings.appearance')}</h2><div className="premium-settings__theme"><button type="button" className={!lightMode ? 'is-active' : ''} onClick={() => !lightMode || toggleTheme()} aria-pressed={!lightMode}><Moon size={15} /> {t('settings.dark')}</button><button type="button" className={lightMode ? 'is-active' : ''} onClick={() => lightMode || toggleTheme()} aria-pressed={lightMode}><Sun size={15} /> {t('settings.light')}</button></div></section>
					<section className="premium-settings__section" aria-labelledby="settings-language-title"><h2 id="settings-language-title"><Languages size={14} /> {t('settings.language')}</h2><div className="premium-settings__theme"><button type="button" className={language === 'en' ? 'is-active' : ''} onClick={() => setLanguage('en')} aria-pressed={language === 'en'}>{t('settings.english')}</button><button type="button" className={language === 'am' ? 'is-active' : ''} onClick={() => setLanguage('am')} aria-pressed={language === 'am'}>{t('settings.amharic')}</button></div></section>
					<nav className="premium-settings__section" aria-labelledby="settings-links-title"><h2 id="settings-links-title">{t('settings.quickLinks')}</h2><div className="premium-settings__links"><Link to="/resume" onClick={() => setSettingsOpen(false)}><span><FolderKanban size={15} /> {t('settings.resume')}</span><span>↗</span></Link><Link to="/projects" onClick={() => setSettingsOpen(false)}><span><FolderKanban size={15} /> {t('settings.projects')}</span><span>↗</span></Link><button type="button" onClick={handleOwnerAccess}><span>{owner ? <GitBranch size={15} /> : <LogIn size={15} />}{owner ? t('settings.manageProjects') : t('settings.ownerSignIn')}</span><span>↗</span></button><Link to="/contact" onClick={() => setSettingsOpen(false)}><span><Mail size={15} /> {t('settings.contact')}</span><span>↗</span></Link>{owner && <button type="button" onClick={handleLogout}><span><LogOut size={15} /> {t('settings.signOut')}</span><span>↗</span></button>}{actionError && <p role="alert">{actionError}</p>}</div></nav>
				</aside>}
			</div>
			<AdminLoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} onLogin={(user) => { setOwner(user); setActionError(''); setLoginOpen(false); setProjectLinksOpen(true) }} />
			<ProjectLinksDialog open={projectLinksOpen} onClose={() => setProjectLinksOpen(false)} />
		</header>
	)
}

export default Header
