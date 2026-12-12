import { useEffect, useState } from 'react'
import ThemeContext from './themeContext.js'

const THEME_STORAGE_KEY = 'novatech-theme-v3'

function ThemeProvider({ children }) {
	const [lightMode, setLightMode] = useState(() => window.localStorage.getItem(THEME_STORAGE_KEY) === 'light')

	useEffect(() => {
		window.localStorage.setItem(THEME_STORAGE_KEY, lightMode ? 'light' : 'dark')
		document.documentElement.dataset.theme = lightMode ? 'light' : 'dark'
	}, [lightMode])

	function toggleTheme() {
		setLightMode((currentMode) => !currentMode)
	}

	return <ThemeContext.Provider value={{ lightMode, toggleTheme }}>{children}</ThemeContext.Provider>
}

export { ThemeProvider }
