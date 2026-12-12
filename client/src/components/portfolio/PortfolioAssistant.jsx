import { useEffect, useRef, useState } from 'react'
import { LoaderCircle, Send, Sparkles } from 'lucide-react'
import { askPortfolioQuestion } from '../../services/portfolioAssistant.js'

const MAX_QUESTION_LENGTH = 500
const MAX_VISIBLE_MESSAGES = 10
const SUGGESTED_QUESTIONS = [
	'What projects has Digis built?',
	'What technologies does Digis work with?',
	"Tell me about Digis' education.",
]

function errorMessage(error) {
	if (error?.code === 'FIREBASE_NOT_CONFIGURED') return error.message
	if (error?.code === 'AI_APPCHECK_SETUP') return `${error.message} Configure App Check using the deployment guide.`
	if (error?.code === 'permission-denied' || error?.code === 'unauthenticated') {
		return 'Firebase AI Logic rejected this request. Check that AI Logic is enabled and App Check is configured and enforced correctly in the Firebase Console.'
	}
	return error?.message || 'The assistant could not respond. Check Firebase AI Logic and your network, then try again.'
}

function PortfolioAssistant({ projects }) {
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
			const answer = await askPortfolioQuestion(question, messages, projects)
			setMessages((current) => [...current, { role: 'assistant', text: answer }].slice(-MAX_VISIBLE_MESSAGES))
		} catch (requestError) {
			setMessages(messages)
			setDraft(question)
			setError(errorMessage(requestError))
		} finally {
			setSending(false)
		}
	}

	return (
		<section className="premium-assistant" id="portfolio-assistant" aria-labelledby="portfolio-assistant-title">
			<div className="premium-assistant__intro">
				<p className="premium-eyebrow"><Sparkles size={14} /> Portfolio AI</p>
				<h2 id="portfolio-assistant-title">Curious about my work?</h2>
				<p>Ask a question about my projects, skills, or experience. The assistant uses published portfolio details and will say when something is not listed.</p>
				<div className="premium-assistant__suggestions" aria-label="Suggested questions">
					{SUGGESTED_QUESTIONS.map((question) => (
						<button key={question} type="button" onClick={() => setDraft(question)} disabled={sending}>{question}</button>
					))}
				</div>
			</div>

			<div className="premium-assistant__chat">
				<div className="premium-assistant__transcript" ref={transcriptRef} role="log" aria-label="Conversation with the portfolio assistant" aria-live="polite" aria-relevant="additions text">
					{messages.length === 0 && (
						<div className="premium-assistant__message premium-assistant__message--assistant">
							<strong>Portfolio assistant</strong>
							<p>Hi! I can help you explore the work and experience shown on this portfolio.</p>
						</div>
					)}
					{messages.map((message, index) => (
						<div className={`premium-assistant__message premium-assistant__message--${message.role}`} key={`${message.role}-${index}`}>
							<strong>{message.role === 'assistant' ? 'Portfolio assistant' : 'You'}</strong>
							<p>{message.text}</p>
						</div>
					))}
					{sending && <p className="premium-assistant__loading" role="status"><LoaderCircle size={16} /> Thinking…</p>}
				</div>
				{error && <p className="premium-assistant__error" role="alert">{error}</p>}
				<form className="premium-assistant__form" onSubmit={handleSubmit}>
					<label className="premium-assistant__sr-only" htmlFor="portfolio-assistant-question">Ask about this portfolio</label>
					<input
						id="portfolio-assistant-question"
						type="text"
						value={draft}
						onChange={(event) => setDraft(event.target.value)}
						maxLength={MAX_QUESTION_LENGTH}
						placeholder="Ask about projects, skills, or experience…"
						autoComplete="off"
						disabled={sending}
					/>
					<button type="submit" aria-label="Send question" disabled={sending || !draft.trim()}>
						{sending ? <LoaderCircle size={17} /> : <Send size={17} />}
					</button>
				</form>
				<p className="premium-assistant__disclaimer">AI can make mistakes. Questions are sent to Firebase AI Logic to generate a reply.</p>
			</div>
		</section>
	)
}

export default PortfolioAssistant
