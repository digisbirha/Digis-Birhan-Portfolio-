import { apiRequest } from '../services/api.js'

const PROJECT_UPDATED_EVENT = 'novatech-projects-updated'

export async function getCustomProjects() {
	const { projects } = await apiRequest('/projects')
	return projects
}

export async function addCustomProject(project) {
	const { project: createdProject } = await apiRequest('/projects', {
		method: 'POST',
		body: JSON.stringify(project),
	})
	window.dispatchEvent(new Event(PROJECT_UPDATED_EVENT))
	return createdProject
}

export async function removeCustomProject(projectId) {
	await apiRequest(`/projects/${encodeURIComponent(projectId)}`, { method: 'DELETE' })
	window.dispatchEvent(new Event(PROJECT_UPDATED_EVENT))
}

export function subscribeToProjectUpdates(callback) {
	window.addEventListener(PROJECT_UPDATED_EVENT, callback)
	return () => window.removeEventListener(PROJECT_UPDATED_EVENT, callback)
}
