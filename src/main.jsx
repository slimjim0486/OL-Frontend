import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary'
import './index.css'
// i18n must be imported before App to initialize
import './i18n'

// Simple loading fallback for i18n
const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
  </div>
)

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <HelmetProvider>
            <ErrorBoundary>
                <Suspense fallback={<LoadingFallback />}>
                    <App />
                </Suspense>
            </ErrorBoundary>
        </HelmetProvider>
    </React.StrictMode>,
)
