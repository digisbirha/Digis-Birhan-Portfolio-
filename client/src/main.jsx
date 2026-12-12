import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/dashboard.css'
import './styles/premium-portfolio.css'
import App from './App.jsx'
import { initializeFirebaseAnalytics } from './services/firebase.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

initializeFirebaseAnalytics().catch((error) => {
  console.error('Firebase Analytics initialization failed.', error)
})
