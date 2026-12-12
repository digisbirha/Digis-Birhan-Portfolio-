import { ArrowRight, ArrowUpRight, GitBranch } from 'lucide-react'
import useLanguage from '../../hooks/useLanguage.js'
import { localizeEntry } from '../../data/localize.js'

function PortfolioCard({ entry, kind = 'project', onSelect }) {
	const { language, t } = useLanguage()
	const localizedEntry = localizeEntry(entry, language)
	const isSkill = kind === 'skill'
	const isResume = kind === 'resume'
	const isProject = kind === 'project'
	const projectNumber = String(localizedEntry.number || localizedEntry.sortOrder || 1).padStart(2, '0')

	return (
		<article className={`premium-card premium-card--${kind}`}>
			{isProject && <div className="premium-card__visual" aria-hidden="true">
				<span>{projectNumber}</span>
				<div className="premium-card__window"><i /><i /><i /></div>
				<strong>{localizedEntry.title}</strong>
			</div>}
			<div className="premium-card__topline">
				<span>{localizedEntry.category || localizedEntry.organization || t('card.portfolio')}</span>
				{localizedEntry.status && <span className="premium-card__status">{localizedEntry.status === 'Live' ? t('card.live') : localizedEntry.status === 'Repository' ? t('card.repository') : localizedEntry.status === 'Complete' ? t('card.complete') : localizedEntry.status}</span>}
			</div>
			{isSkill && localizedEntry.short && <span className="premium-card__icon" aria-hidden="true">{localizedEntry.short}</span>}
			<h3>{localizedEntry.title}</h3>
			{localizedEntry.organization && <p className="premium-card__organization">{localizedEntry.organization}</p>}
			{localizedEntry.date && <time>{localizedEntry.date}</time>}
			{localizedEntry.summary && <p className="premium-card__summary">{localizedEntry.summary}</p>}
			{localizedEntry.tags?.length > 0 && <div className="premium-tags">{localizedEntry.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
			<div className="premium-card__actions">
				{localizedEntry.url && <a href={localizedEntry.url} target="_blank" rel="noreferrer">{t('card.liveProject')} <ArrowUpRight size={14} /></a>}
				{localizedEntry.githubUrl && <a href={localizedEntry.githubUrl} target="_blank" rel="noreferrer">{t('card.github')} <GitBranch size={14} /></a>}
				<button type="button" onClick={() => onSelect(localizedEntry)}>{isResume ? t('card.viewResume') : t('card.viewDetails')} <ArrowRight size={14} /></button>
			</div>
		</article>
	)
}

export default PortfolioCard
