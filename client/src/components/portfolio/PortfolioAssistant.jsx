import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Send, Sparkles } from 'lucide-react'
import { askPortfolioQuestion } from '../../services/portfolioAssistant.js'
import useLanguage from '../../hooks/useLanguage.js'

const MAX_QUESTION_LENGTH = 500
const MAX_VISIBLE_MESSAGES = 10

function errorMessage(error, t) {
	if (error?.code === 'FIREBASE_NOT_CONFIGURED') return t('firebaseError.configurationMissing')
	if (error?.code === 'AI_APPCHECK_SETUP') return t('assistant.appCheckHelp')
	if (error?.code === 'permission-denied' || error?.code === 'unauthenticated') {
		return t('assistant.firebaseRejected')
	}
	return t('assistant.error')
}

function PortfolioAssistant({ projects }) {
	const { language, t } = useLanguage()
	const [messages, setMessages] = useState([])
	const [draft, setDraft] = useState('')
	const [error, setError] = useState('')
	const [sending, setSending] = useState(false)
	const transcriptRef = useRef(null)

	useEffect(() => {
		if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
	}, [messages, sending])

	async function handleSubmit(event) {
		event.preventDefault()
		const question = draft.trim()
		if (!question || sending) return

		setError('')
		setDraft('')
		setSending(true)
		setMessages((current) => [...current, { role: 'user', text: question }].slice(-MAX_VISIBLE_MESSAGES))
		try {
			const answer = await askPortfolioQuestion(question, messages, projects, language)
			setMessages((current) => [...current, { role: 'assistant', text: answer }].slice(-MAX_VISIBLE_MESSAGES))
		} catch (requestError) {
			setMessages(messages)
			setDraft(question)
			setError(errorMessage(requestError, t))
		} finally {
			setSending(false)
		}
	}

	return (
		<section className="premium-assistant" id="portfolio-assistant" aria-labelledby="portfolio-assistant-title">
			<div className="premium-assistant__intro">
				<p className="premium-eyebrow"><Sparkles size={14} /> {t('assistant.eyebrow')}</p>
				<h2 id="portfolio-assistant-title">{t('assistant.title')}</h2>
				<p>{t('assistant.description')}</p>
				<div className="premium-assistant__suggestions" aria-label={t('assistant.suggestionsAria')}>
					{['assistant.suggestionProjects', 'assistant.suggestionSkills', 'assistant.suggestionEducation'].map((key) => (
						<button key={key} type="button" onClick={() => setDraft(t(key))} disabled={sending}>{t(key)}</button>
					))}
				</div>
			</div>

			<div className="premium-assistant__chat">
				<div className="premium-assistant__transcript" ref={transcriptRef} role="log" aria-label={t('assistant.transcriptAria')} aria-live="polite" aria-relevant="additions text">
					{messages.length === 0 && (
						<div className="premium-assistant__message premium-assistant__message--assistant">
							<strong>{t('assistant.greetingTitle')}</strong>
							<p>{t('assistant.greeting')}</p>
						</div>
					)}
					{messages.map((message, index) => (
						<div className={`premium-assistant__message premium-assistant__message--${message.role}`} key={`${message.role}-${index}`}>
							<strong>{message.role === 'assistant' ? t('assistant.greetingTitle') : t('assistant.you')}</strong>
							<p>{message.text}</p>
						</div>
					))}
					{sending && <p className="premium-assistant__loading" role="status"><LoaderCircle size={16} /> {t('assistant.thinking')}</p>}
				</div>
				{error && <p className="premium-assistant__error" role="alert">{error}</p>}
				<form className="premium-assistant__form" onSubmit={handleSubmit}>
					<label className="premium-assistant__sr-only" htmlFor="portfolio-assistant-question">{t('assistant.inputLabel')}</label>
					<input
						id="portfolio-assistant-question"
						type="text"
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						maxLength={MAX_QUESTION_LENGTH}
						placeholder={t('assistant.placeholder')}
						autoComplete="off"
						disabled={sending}
					/>
					<button type="submit" aria-label={t('assistant.send')} disabled={sending || !draft.trim()}>
						{sending ? <LoaderCircle size={17} /> : <Send size={17} />}
					</button>
				</form>
				<p className="premium-assistant__disclaimer">{t('assistant.disclaimer')}</p>
			</div>
		</section>
	)
}

export default PortfolioAssistant
