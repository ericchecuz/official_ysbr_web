import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import KiteSafariPage from './KiteSafariPage.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <KiteSafariPage />
  </StrictMode>,
)
