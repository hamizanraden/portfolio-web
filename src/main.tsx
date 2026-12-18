import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Intro from './Intro'

import '../style.css'
import './pixelCursor'

createRoot(document.getElementById('root')!).render(
  <StrictMode><Intro><App /></Intro></StrictMode>
)
