import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'
import { isStandaloneMode } from './lib/pwaInstall'

// The installed app doesn't pinch or double-tap zoom, like other phone apps.
// Browser tabs still can: people with low vision rely on it.
if (isStandaloneMode()) {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover')
  document.documentElement.style.touchAction = 'pan-x pan-y'
  // iPhones ignore the viewport setting, so stop the pinch itself.
  document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
