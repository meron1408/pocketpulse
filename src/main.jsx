import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import './index.css'
import App from './App.jsx'

// Apply performance optimizations only in the Android app
if (Capacitor.getPlatform() === 'android') {
  document.documentElement.classList.add('capacitor')
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)