import React from 'react'
import ReactDOM from 'react-dom/client'
import { pdfjs } from 'react-pdf'
import './styles/index.css'
import App from './App'
import { I18nextProvider } from 'react-i18next'
import i18n from './i18n'

pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.js'

const root = ReactDOM.createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </React.StrictMode>
)
