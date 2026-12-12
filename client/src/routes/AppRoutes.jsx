import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import useLanguage from '../hooks/useLanguage.js'

const Dashboard = lazy(() => import('../pages/Dashboard.jsx'))
const Contact = lazy(() => import('../pages/Contact.jsx'))
const Certificates = lazy(() => import('../pages/Certificates.jsx'))
const Education = lazy(() => import('../pages/Education.jsx'))
const Experience = lazy(() => import('../pages/Experience.jsx'))
const Overview = lazy(() => import('../pages/Overview.jsx'))
const Projects = lazy(() => import('../pages/Projects.jsx'))
const Research = lazy(() => import('../pages/Research.jsx'))
const Resume = lazy(() => import('../pages/Resume.jsx'))
const Skills = lazy(() => import('../pages/Skills.jsx'))

function ScrollToTop() {
	const { pathname, hash } = useLocation()

	useEffect(() => {
		if (!hash) {
			window.scrollTo(0, 0)
			return undefined
		}

		const frame = window.requestAnimationFrame(() => {
			const target = document.getElementById(hash.slice(1))
			if (target) target.scrollIntoView()
			else window.scrollTo(0, 0)
		})
		return () => window.cancelAnimationFrame(frame)
	}, [pathname, hash])

	return null
}

function AppRoutes() {
	const { t } = useLanguage()
	return (
		<>
			<ScrollToTop />
			<Suspense fallback={<main className="management-route-state" role="status">{t('page.loading')}</main>}>
				<Routes>
					<Route path="/" element={<Dashboard />} />
					<Route path="/contact" element={<Contact />} />
					<Route path="/projects/certificates" element={<Certificates />} />
					<Route path="/certificates" element={<Navigate to="/projects/certificates" replace />} />
					<Route path="/about" element={<Overview />} />
					<Route path="/education" element={<Education />} />
					<Route path="/experience" element={<Experience />} />
					<Route path="/skills" element={<Skills />} />
					<Route path="/projects" element={<Projects />} />
					<Route path="/research" element={<Research />} />
					<Route path="/resume" element={<Resume />} />
					<Route path="*" element={<Dashboard />} />
				</Routes>
			</Suspense>
		</>
	)
}

export default AppRoutes
