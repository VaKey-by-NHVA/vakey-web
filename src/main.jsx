import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import InformationPage from './InformationPage.jsx'
import { informationPages } from './siteContent'

const path = window.location.pathname.replace(/\/$/, '') || '/'
const root = document.getElementById('root')
const app = (
  <StrictMode>
    {informationPages[path] ? <InformationPage path={path} /> : <App />}
  </StrictMode>
)
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
