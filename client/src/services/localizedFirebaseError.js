const errorKeys = {
	FIREBASE_NOT_CONFIGURED: 'firebaseError.configurationMissing',
	'auth/invalid-credential': 'firebaseError.invalidCredentials',
	'auth/operation-not-allowed': 'firebaseError.emailPasswordDisabled',
	'auth/too-many-requests': 'firebaseError.tooManyRequests',
	'auth/network-request-failed': 'firebaseError.network',
	'permission-denied': 'firebaseError.permissionDenied',
	'unauthenticated': 'firebaseError.unauthenticated',
	'storage/unauthorized': 'firebaseError.permissionDenied',
}

export function localizedFirebaseError(error, t) {
	const key = errorKeys[error?.code]
	return key ? t(key) : t('firebaseError.unknown')
}
