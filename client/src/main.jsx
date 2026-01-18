import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App'
import Session from './pages/Session'
import Feedback from './pages/Feedback'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/session/:id" element={<Session />} />
        <Route path="/feedback/:presenterId" element={<Feedback />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
