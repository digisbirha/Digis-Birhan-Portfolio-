import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { onAuthStateChanged, sendEmailVerification, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { getFirebaseServices, isOwnerEmail } from './firebase.js'

const PROJECTS_COLLECTION = 'projects'

function firebaseError(error) {
	const messages = {
		'auth/invalid-credential': 'Email or password is incorrect.',
		'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase Authentication.',
		'auth/too-many-requests': 'Too many sign-in attempts. Wait a little and try again.',
		'auth/network-request-failed': 'Could not reach Firebase. Check your internet connection and Firebase settings.',
		'permission-denied': 'Firebase denied this request. Check that the matching admins document has isAdmin set to true.',
		'unauthenticated': 'Sign in with the configured owner account to manage projects.',
	}
	const wrappedError = new Error(messages[error.code] || error.message || 'Firebase request failed.', { cause: error })
	wrappedError.code = error.code
	return wrappedError
}

function currentUser(auth) {
	if (auth.currentUser) return Promise.resolve(auth.currentUser)
	return new Promise((resolve, reject) => {
		let unsubscribe = () => {}
		unsubscribe = onAuthStateChanged(auth, (user) => {
			unsubscribe()
			resolve(user)
		}, (error) => {
			unsubscribe()
			reject(error)
		})
	})
}

function normalizeHttpsUrl(value, label) {
	if (typeof value !== 'string' || value.length > 2048) throw new Error(`${label} must be a valid HTTPS URL.`)
	let parsed
	try {
		parsed = new URL(value.trim())
	} catch {
		throw new Error(`${label} must be a valid HTTPS URL.`)
	}
	if (parsed.protocol !== 'https:' || !parsed.hostname || parsed.username || parsed.password) {
		throw new Error(`${label} must be a valid HTTPS URL.`)
	}
	return parsed
}

function validateProject(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Project details must be an object.')
	const title = typeof body.title === 'string' ? body.title.trim() : ''
	const titleAm = typeof body.titleAm === 'string' ? body.titleAm.trim() : ''
	const category = typeof body.category === 'string' ? body.category.trim() : ''
	const categoryAm = typeof body.categoryAm === 'string' ? body.categoryAm.trim() : ''
	const summary = typeof body.summary === 'string' ? body.summary.trim() : ''
	const summaryAm = typeof body.summaryAm === 'string' ? body.summaryAm.trim() : ''
	if (!title || title.length > 100) throw new Error('Title is required and must be 100 characters or fewer.')
	if (!titleAm || titleAm.length > 100) throw new Error('Amharic title is required and must be 100 characters or fewer.')
	if (!category || category.length > 60) throw new Error('Category is required and must be 60 characters or fewer.')
	if (!categoryAm || categoryAm.length > 60) throw new Error('Amharic category is required and must be 60 characters or fewer.')
	if (!summary || summary.length > 280) throw new Error('Description is required and must be 280 characters or fewer.')
	if (!summaryAm || summaryAm.length > 280) throw new Error('Amharic description is required and must be 280 characters or fewer.')

	const deployedUrl = normalizeHttpsUrl(body.url, 'Deployed project URL')
	const githubUrl = normalizeHttpsUrl(body.githubUrl, 'GitHub repository URL')
	const repository = githubUrl.pathname.split('/').filter(Boolean)
	if (githubUrl.hostname !== 'github.com' || repository.length !== 2 || githubUrl.search || githubUrl.hash) {
		throw new Error('GitHub URL must link to a repository on github.com.')
	}
	repository[1] = repository[1].replace(/\.git$/i, '')
	if (!repository[1]) throw new Error('GitHub URL must include a repository name.')

	return {
		title,
		titleAm,
		category,
		categoryAm,
		summary,
		summaryAm,
		url: deployedUrl.href,
		githubUrl: `https://github.com/${repository.map(encodeURIComponent).join('/')}`,
	}
}

function projectFromSnapshot(snapshot) {
	const data = snapshot.data()
	return {
		...data,
		_id: snapshot.id,
		createdAt: data.createdAt?.toDate().toISOString() || null,
		status: 'Live',
	}
}

function parseBody(body) {
	if (typeof body !== 'string') return body || {}
	try {
		return JSON.parse(body)
	} catch {
		throw new Error('Request body must be valid JSON.')
	}
}

export async function apiRequest(path, options = {}) {
	const services = getFirebaseServices()
	const { auth, db } = services
	const method = (options.method || 'GET').toUpperCase()
	const body = parseBody(options.body)

	try {
		if (path === '/health' && method === 'GET') return { status: 'ok' }
		if (path === '/auth/me' && method === 'GET') {
			const user = await currentUser(auth)
			return { user: user ? { uid: user.uid, email: user.email, emailVerified: user.emailVerified } : null }
		}
		if (path === '/auth/login' && method === 'POST') {
			const result = await signInWithEmailAndPassword(auth, body.email, body.password)
			return { user: { uid: result.user.uid, email: result.user.email, emailVerified: result.user.emailVerified } }
		}
		if (path === '/auth/send-verification-email' && method === 'POST') {
			const user = await currentUser(auth)
			if (!isOwnerEmail(user)) throw new Error('Only the configured owner can request an email verification link.')
			if (user.emailVerified) return { sent: false }
			await sendEmailVerification(user)
			return { sent: true }
		}
		if (path === '/auth/logout' && method === 'POST') {
			await signOut(auth)
			return null
		}
		if (path === '/projects' && method === 'GET') {
			const projects = await getDocs(query(collection(db, PROJECTS_COLLECTION), orderBy('createdAt', 'desc')))
			return { projects: projects.docs.map(projectFromSnapshot) }
		}
		if (path === '/projects' && method === 'POST') {
			const project = validateProject(body)
			const reference = await addDoc(collection(db, PROJECTS_COLLECTION), {
				...project,
				createdAt: serverTimestamp(),
			})
			const created = await getDoc(reference)
			return { project: projectFromSnapshot(created) }
		}
		if (path.startsWith('/projects/') && method === 'DELETE') {
			const projectId = decodeURIComponent(path.slice('/projects/'.length))
			if (!projectId || projectId.includes('/')) throw new Error('Invalid project ID.')
			await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId))
			return null
		}
		throw new Error('Unsupported Firebase operation.')
	} catch (error) {
		throw firebaseError(error)
	}
}

export function subscribeToAuth(callback, onError) {
	try {
		const { auth } = getFirebaseServices()
		return onAuthStateChanged(auth, callback, onError)
	} catch (error) {
		queueMicrotask(() => onError(error))
		return () => {}
	}
}
