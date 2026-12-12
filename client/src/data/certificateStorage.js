import { collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore'
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { getFirebaseServices } from '../services/firebase.js'

const CERTIFICATES_COLLECTION = 'certificates'
const CERTIFICATE_UPDATED_EVENT = 'novatech-certificates-updated'
const FILE_TYPES = {
	'image/jpeg': 'jpg',
	'image/png': 'png',
	'image/webp': 'webp',
	'application/pdf': 'pdf',
}
const MAX_FILE_SIZE = 10 * 1024 * 1024

function assertCertificate(certificate, file) {
	const fields = ['title', 'titleAm', 'issuer', 'issuerAm', 'date']
	if (!certificate || fields.some((field) => typeof certificate[field] !== 'string' || !certificate[field].trim())) {
		throw new Error('Certificate details are required in English and Amharic.')
	}
	if (certificate.title.length > 120 || certificate.titleAm.length > 120
		|| certificate.issuer.length > 120 || certificate.issuerAm.length > 120
		|| certificate.date.length > 40
		|| (certificate.description && certificate.description.length > 500)
		|| (certificate.descriptionAm && certificate.descriptionAm.length > 500)) {
		throw new Error('Certificate details exceed the allowed length.')
	}
	if (file && (!FILE_TYPES[file.type] || file.size > MAX_FILE_SIZE)) {
		throw new Error('Choose a PNG, JPG, WebP image or PDF up to 10 MB.')
	}
}

function certificateFromDocument(snapshot) {
	return { ...snapshot.data(), _id: snapshot.id }
}

export async function getCertificates() {
	const { db } = getFirebaseServices()
	const result = await getDocs(query(collection(db, CERTIFICATES_COLLECTION), orderBy('createdAt', 'desc')))
	return result.docs.map(certificateFromDocument)
}

export async function addCertificate(certificate, file) {
	assertCertificate(certificate, file)
	const { db, storage } = getFirebaseServices()
	const certificateRef = doc(collection(db, CERTIFICATES_COLLECTION))
	const storagePath = file ? `${CERTIFICATES_COLLECTION}/${certificateRef.id}/certificate.${FILE_TYPES[file.type]}` : ''
	const fileRef = file ? ref(storage, storagePath) : null
	if (fileRef) await uploadBytes(fileRef, file, { contentType: file.type })

	try {
		const fileUrl = fileRef ? await getDownloadURL(fileRef) : ''
		const record = {
			...certificate,
			title: certificate.title.trim(),
			titleAm: certificate.titleAm.trim(),
			issuer: certificate.issuer.trim(),
			issuerAm: certificate.issuerAm.trim(),
			description: certificate.description?.trim() || '',
			descriptionAm: certificate.descriptionAm?.trim() || '',
			date: certificate.date.trim(),
			fileUrl,
			storagePath,
			fileType: file?.type || '',
			createdAt: serverTimestamp(),
		}
		await setDoc(certificateRef, record)
		window.dispatchEvent(new Event(CERTIFICATE_UPDATED_EVENT))
		return { ...record, _id: certificateRef.id }
	} catch (error) {
		if (fileRef) {
			try {
				await deleteObject(fileRef)
			} catch (cleanupError) {
				throw new AggregateError(
					[error, cleanupError],
					'Could not save the certificate record, and the uploaded file could not be removed.',
					{ cause: cleanupError },
				)
			}
		}
		throw error
	}
}

export async function removeCertificate(certificate) {
	const { db, storage } = getFirebaseServices()
	await deleteDoc(doc(db, CERTIFICATES_COLLECTION, certificate._id))
	window.dispatchEvent(new Event(CERTIFICATE_UPDATED_EVENT))
	if (certificate.storagePath) {
		try {
			await deleteObject(ref(storage, certificate.storagePath))
		} catch (error) {
			throw new Error('Certificate record removed, but its file could not be removed from storage.', { cause: error })
		}
	}
}

export function subscribeToCertificateUpdates(callback) {
	window.addEventListener(CERTIFICATE_UPDATED_EVENT, callback)
	return () => window.removeEventListener(CERTIFICATE_UPDATED_EVENT, callback)
}
