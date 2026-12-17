import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import App from './App'
import MobileNotice from './ui/MobileNotice'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <MobileNotice />
  </StrictMode>,
)
