import { ArrowRight, ArrowUpRight, GitBranch } from 'lucide-react'

function PortfolioCard({ entry, kind = 'project', onSelect }) {
	const isSkill = kind === 'skill'
	const isResume = kind === 'resume'
	const isProject = kind === 'project'
	const projectNumber = String(entry.number || entry.sortOrder || 1).padStart(2, '0')

	return (
		<article className={`premium-card premium-card--${kind}`}>
			{isProject && <div className="premium-card__visual" aria-hidden="true">
				<span>{projectNumber}</span>
				<div className="premium-card__window"><i /><i /><i /></div>
				<strong>{entry.title}</strong>
			</div>}
			<div className="premium-card__topline">
				<span>{entry.category || entry.organization || 'Portfolio'}</span>
				{entry.status && <span className="premium-card__status">{entry.status}</span>}
			</div>
			{isSkill && entry.short && <span className="premium-card__icon" aria-hidden="true">{entry.short}</span>}
			<h3>{entry.title}</h3>
			{entry.organization && <p className="premium-card__organization">{entry.organization}</p>}
			{entry.date && <time>{entry.date}</time>}
			{entry.summary && <p className="premium-card__summary">{entry.summary}</p>}
			{entry.tags?.length > 0 && <div className="premium-tags">{entry.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
			<div className="premium-card__actions">
				{entry.url && <a href={entry.url} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={14} /></a>}
				{entry.githubUrl && <a href={entry.githubUrl} target="_blank" rel="noreferrer">GitHub <GitBranch size={14} /></a>}
				<button type="button" onClick={() => onSelect(entry)}>{isResume ? 'View resume' : 'View details'} <ArrowRight size={14} /></button>
			</div>
		</article>
	)
}

export default PortfolioCard
