export function localizeEntry(entry, language) {
	if (!entry || language !== 'am') return entry
	const localized = { ...entry }
	for (const field of ['title', 'category', 'summary', 'organization', 'date', 'status', 'location']) {
		if (localized[`${field}Am`]) localized[field] = localized[`${field}Am`]
	}
	if (localized.tagsAm) localized.tags = localized.tagsAm
	return localized
}

export function localizeEntries(entries, language) {
	return entries.map((entry) => localizeEntry(entry, language))
}
