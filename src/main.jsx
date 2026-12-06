import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { enableProtection } from './lib/protect.js'
import { initInstallCapture, registerSW } from './lib/pwa.js'
import './styles/global.css'

// Protection is on in production builds. In dev, add ?protect=1 to the URL to test it.
if (import.meta.env.PROD || window.location.search.includes('protect=1')) {
  enableProtection()
}
initInstallCapture()
registerSW()

createRoot(document.getElementById('root')).render(<App />)
