import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'
import { getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
	appId: import.meta.env.VITE_FIREBASE_APP_ID,
	measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
	ownerEmail: import.meta.env.VITE_OWNER_EMAIL,
}
const requiredConfigKeys = ['apiKey', 'authDomain', 'projectId', 'appId', 'ownerEmail']
const requiredAppConfigKeys = requiredConfigKeys.filter((key) => key !== 'ownerEmail')
const optionalConfigKeys = ['storageBucket', 'messagingSenderId', 'measurementId']
const configEnvNames = {
	apiKey: 'VITE_FIREBASE_API_KEY',
	authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
	projectId: 'VITE_FIREBASE_PROJECT_ID',
	storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
	messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
	appId: 'VITE_FIREBASE_APP_ID',
	measurementId: 'VITE_FIREBASE_MEASUREMENT_ID',
	ownerEmail: 'VITE_OWNER_EMAIL',
}
let appCheck = null

function isConfigured(value) {
	if (typeof value !== 'string') return false
	const trimmed = value.trim()
	return Boolean(trimmed) && !/^(your(?:\b|[_\s])|<|placeholder\b|replace[_\s]|change[_\s])/i.test(trimmed)
}

function firebaseConfigError(invalidKeys) {
	const missingVariables = invalidKeys.map((key) => configEnvNames[key])
	const details = missingVariables.length > 0 ? ` Missing or placeholder values: ${missingVariables.join(', ')}.` : ''
	const error = new Error(`Firebase configuration is missing or still contains example placeholders.${details} In client/.env.local, use the real web app settings from Firebase Console > Project settings > General, then restart Vite.`)
	error.code = 'FIREBASE_NOT_CONFIGURED'
	return error
}

export function getFirebaseApp() {
	const invalidKeys = [
		...requiredAppConfigKeys.filter((key) => !isConfigured(firebaseConfig[key])),
		...optionalConfigKeys.filter((key) => firebaseConfig[key]?.trim() && !isConfigured(firebaseConfig[key])),
	]
	if (invalidKeys.length > 0) throw firebaseConfigError(invalidKeys)
	const firebaseOptions = Object.fromEntries(Object.entries(firebaseConfig)
		.filter(([key, value]) => key !== 'ownerEmail' && value?.trim()))
	return getApps().find(({ name }) => name === '[DEFAULT]') || initializeApp(firebaseOptions)
}

export function getFirebaseAppCheck() {
	const siteKey = import.meta.env.VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY?.trim()
	const useDebugProvider = import.meta.env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN === 'true'

	if (appCheck) return appCheck
	if (!siteKey) {
		if (!useDebugProvider) return null
		const error = new Error('App Check debug mode is enabled, but VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY is missing.')
		error.code = 'AI_APPCHECK_SETUP'
		throw error
	}
	if (useDebugProvider && !import.meta.env.DEV) {
		const error = new Error('The App Check debug provider can only be enabled in a development build.')
		error.code = 'AI_APPCHECK_SETUP'
		throw error
	}
	if (useDebugProvider) self.FIREBASE_APPCHECK_DEBUG_TOKEN = true

	appCheck = initializeAppCheck(getFirebaseApp(), {
		provider: new ReCaptchaV3Provider(siteKey),
		isTokenAutoRefreshEnabled: true,
	})
	return appCheck
}

export function getFirebaseServices() {
	const invalidKeys = requiredConfigKeys.filter((key) => !isConfigured(firebaseConfig[key]))
	if (invalidKeys.length > 0) throw firebaseConfigError(invalidKeys)
	const app = getFirebaseApp()
	getFirebaseAppCheck()
	return { auth: getAuth(app), db: getFirestore(app), storage: getStorage(app) }
}

export async function initializeFirebaseAnalytics() {
	if (!isConfigured(firebaseConfig.measurementId)) return null
	const app = getFirebaseApp()
	const { getAnalytics, isSupported } = await import('firebase/analytics')
	if (!(await isSupported())) return null
	return getAnalytics(app)
}

export function isOwnerEmail(user) {
	const ownerEmail = firebaseConfig.ownerEmail?.trim().toLowerCase()
	return Boolean(user?.email && user.email.toLowerCase() === ownerEmail)
}

export function isOwnerAccount(user) {
	return isOwnerEmail(user) && user.emailVerified === true
}
