function SectionHeading({ eyebrow, title, description, action, id }) {
	return (
		<div className="premium-section-heading">
			<div>
				<p className="premium-eyebrow">{eyebrow}</p>
				<h2 id={id}>{title}</h2>
				{description && <p className="premium-section-heading__description">{description}</p>}
			</div>
			{action}
		</div>
	)
}

export default SectionHeading
