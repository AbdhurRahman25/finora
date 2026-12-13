
import { Routes, Route, Navigate } from 'react-router-dom'

import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Records from './pages/Records'
import FinanceStatus from './pages/FinanceStatus'

import { FinanceProvider } from './context/FinanceContext'

export default function App() {
  return (
    <FinanceProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/records" element={<Records />} />
          <Route
            path="/finance-status"
            element={<FinanceStatus />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </FinanceProvider>
  )
}
