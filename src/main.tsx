import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { LazyMotion, MotionConfig } from 'framer-motion'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import './styles/index.css'
import { ThemeProvider } from './hooks/useTheme'
import { router } from './app/router'
import { reloadOnce } from './lib/reloadOnce'

// After a new deploy, page chunks from the previous build no longer exist.
// Vite fires this event when one fails to load; reload once to get the latest build.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadOnce()) event.preventDefault()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LazyMotion features={() => import('./app/motionFeatures').then((m) => m.default)} strict>
        <MotionConfig reducedMotion="user">
          <RouterProvider router={router} />
        </MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  </StrictMode>,
)
