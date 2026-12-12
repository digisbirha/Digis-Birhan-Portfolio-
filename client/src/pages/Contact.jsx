import { useState } from 'react'
import {
	ArrowRight,
	Mail,
	MapPin,
	Navigation,
	Phone,
	Send,
} from 'lucide-react'
import Footer from '../components/layout/Footer.jsx'
import Header from '../components/layout/Header.jsx'
import portfolioData from '../data/portfolioData.js'
import useTheme from '../hooks/useTheme.js'

function Contact() {
	const { lightMode } = useTheme()
	const [feedback, setFeedback] = useState('')
	const [feedbackType, setFeedbackType] = useState('')
	const profile = portfolioData.profile[0]
	const locationQuery = encodeURIComponent(profile.location)
	const mapSearchUrl = `https://www.google.com/maps/search/?api=1&query=${locationQuery}`

	function handleSubmit(event) {
		event.preventDefault()
		const formData = new FormData(event.currentTarget)
		const name = formData.get('name')
		const email = formData.get('email')
		const subject = formData.get('subject')
		const message = formData.get('message')
		const mailSubject = encodeURIComponent(`${subject} - ${name}`)
		const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)
		setFeedback('Opening your email app with the message ready to send.')
		setFeedbackType('success')
		window.location.href = `mailto:${profile.email}?subject=${mailSubject}&body=${mailBody}`
	}

	return (
		<main className={`portfolio premium-page contact-page${lightMode ? ' premium-page--light' : ''}`}>
			<Header activePage="Contact" />
			<header className="contact-page-heading"><p>Contact</p><h1>Get in touch</h1><span>Send a message using the form below.</span></header>

			<section className="contact-workspace" aria-label="Contact information and message form">
				<section className="contact-panel contact-info" aria-labelledby="contact-info-title">
					<div className="contact-panel__heading"><span className="section-heading__icon"><Mail size={17} /></span><div><h2 id="contact-info-title">Contact details</h2><p>Direct contact information.</p></div></div>
					<div className="contact-channel-list">
						<a className="contact-channel" href={`mailto:${profile.email}`}><span className="contact-channel__icon"><Mail size={17} /></span><span className="contact-channel__body"><strong>Email</strong><span>{profile.email}</span></span></a>
						<a className="contact-channel" href={`tel:${encodeURIComponent(profile.phone)}`}><span className="contact-channel__icon"><Phone size={17} /></span><span className="contact-channel__body"><strong>Phone</strong><span>{profile.phone}</span></span></a>
						<div className="contact-channel contact-channel--location"><span className="contact-channel__icon"><MapPin size={17} /></span><span className="contact-channel__body"><strong>Location</strong><span>{profile.location}</span></span></div>
					</div>
					{profile?.imageUrl && <img className="contact-profile-image" src={profile.imageUrl} alt={profile.imageAlt || profile.title} loading="lazy" />}
					{profile?.url && <a className="contact-profile-link" href={profile.url} target="_blank" rel="noreferrer">Website or profile <ArrowRight size={12} /></a>}
					<nav className="contact-socials" aria-label="Contact options">{profile?.email && <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={16} /></a>}{profile?.phone && <a href={`tel:${encodeURIComponent(profile.phone)}`} aria-label="Phone"><Phone size={16} /></a>}</nav>
				</section>

				<section className="contact-panel contact-form-panel" aria-labelledby="contact-form-title">
					<div className="contact-panel__heading"><span className="section-heading__icon"><Send size={17} /></span><div><h2 id="contact-form-title">Send me a message</h2><p>Share a few details and I’ll get back to you.</p></div></div>
					<form className="contact-form" onSubmit={handleSubmit}>
						<input className="contact-form__trap" name="website" type="text" tabIndex="-1" autoComplete="off" aria-hidden="true" />
						<label htmlFor="contact-name">Full name <span>*</span><input id="contact-name" name="name" type="text" autoComplete="name" placeholder="Your name" required maxLength="100" /></label>
						<label htmlFor="contact-email">Email address <span>*</span><input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength="254" /></label>
						<label htmlFor="contact-subject">Subject <span>*</span><select id="contact-subject" name="subject" defaultValue="" required><option value="" disabled>Select a subject</option><option>Project collaboration</option><option>Career opportunity</option><option>Research discussion</option><option>General question</option></select></label>
						<label htmlFor="contact-message">Message <span>*</span><textarea id="contact-message" name="message" placeholder="Type your message here..." rows="4" required maxLength="3000" /></label>
						<button className="button button--primary" type="submit"><Send size={14} /> Open email app <ArrowRight size={13} /></button>
						<p className={`contact-form__feedback${feedbackType ? ` is-${feedbackType}` : ''}`} role="status" aria-live="polite">{feedback}</p>
					</form>
				</section>

				{profile?.location && <section className="contact-panel contact-location-panel" aria-labelledby="contact-location-title">
					<div className="contact-location-panel__identity"><span className="contact-location-panel__seal"><MapPin size={23} /></span><div><h2 id="contact-location-title">Location</h2><p>{profile.location}</p></div></div>
					<div className="contact-map"><iframe title={`Map showing ${profile.location}`} src={`https://maps.google.com/maps?q=${locationQuery}&z=11&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /><a className="contact-map__label" href={mapSearchUrl} target="_blank" rel="noreferrer"><MapPin size={15} /><span>{profile.location}</span></a></div>
					<a className="contact-map__action" href={mapSearchUrl} target="_blank" rel="noreferrer"><Navigation size={13} /> View on Google Maps <ArrowRight size={12} /></a>
				</section>}
			</section>
			<Footer />
		</main>
	)
}

export default Contact