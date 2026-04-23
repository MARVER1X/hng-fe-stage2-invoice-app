import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AppProvider } from './context/AppContext.jsx'

/**
 * StrictMode — development tool that intentionally double-invokes
 * renders and effects to help detect side effects. Has no effect
 * in production builds.
 *
 * AppProvider wraps everything so ALL components in the tree
 * can access global state via useApp() without prop drilling.
 */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <App />
    </AppProvider>
  </StrictMode>
)
