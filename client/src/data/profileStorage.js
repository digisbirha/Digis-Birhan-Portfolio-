import portfolioData from './portfolioData.js'

const PROFILE_STORAGE_KEY = 'novatech-profile'
const PROFILE_UPDATED_EVENT = 'novatech-profile-updated'

export function getStoredProfile() {
	const defaults = portfolioData.profile[0]
	try {
		const stored = JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) || 'null')
		return stored ? { ...defaults, ...stored } : { ...defaults }
	} catch {
		return { ...defaults }
	}
}

export function saveStoredProfile(profile) {
	const updatedProfile = { ...portfolioData.profile[0], ...profile }
	try {
		window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedProfile))
	} catch {
		return null
	}
	Object.assign(portfolioData.profile[0], updatedProfile)
	window.dispatchEvent(new Event(PROFILE_UPDATED_EVENT))
	return updatedProfile
}

export function subscribeToProfileUpdates(callback) {
	window.addEventListener(PROFILE_UPDATED_EVENT, callback)
	return () => window.removeEventListener(PROFILE_UPDATED_EVENT, callback)
}
