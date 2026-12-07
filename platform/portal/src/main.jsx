import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// EduVision system UI (shared by every app) — after the portal's own styles so it wins
import '../../shared-ui/ev-components.css'
import '../../shared-ui/ev-system.css'
import '../../shared-ui/ev-system.js'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
