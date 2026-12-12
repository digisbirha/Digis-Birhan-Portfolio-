import { useEffect, useMemo, useState } from 'react'
import LanguageContext from './languageContext.js'
import translations from '../i18n/translations.js'

const LANGUAGE_STORAGE_KEY = 'novatech-language-v1'

function LanguageProvider({ children }) {
	const [language, setLanguage] = useState(() => {
		const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
		return savedLanguage === 'am' ? 'am' : 'en'
	})

	useEffect(() => {
		window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
		document.documentElement.lang = language === 'am' ? 'am' : 'en'
	}, [language])

	const value = useMemo(() => ({
		language,
		setLanguage,
		t: (key, values = {}) => {
			const template = translations[language][key] || translations.en[key] || key
			return template.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? '')
		},
	}), [language])

	return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export { LanguageProvider }
