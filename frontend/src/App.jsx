import React, { Component } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Register from './pages/Register.jsx'
import Login from './pages/Login.jsx'
import Verify from './pages/Verify.jsx'
import VerifyOtp from './pages/VerifyOtp.jsx'
import Dashboard from './pages/Dashboard.jsx'
import { ToastContainer } from 'react-toastify'
import { AppProvider, AppData } from './context/AppContext.jsx'
import Loading from './Loading.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('Uncaught error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-red-50">
          <div className="max-w-lg rounded-xl border border-red-200 bg-white p-6 shadow">
            <h1 className="text-xl font-bold text-red-700">Something went wrong</h1>
            <pre className="mt-4 whitespace-pre-wrap text-sm text-gray-700">
              {this.state.error?.toString()}
            </pre>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

const AppRoutes = () => {
  const { isAuth, loading } = AppData();

  if (loading) return <Loading />;

  return (
    <Routes>
      <Route path="/" element={isAuth ? <Home /> : <Login />} />
      <Route path="/login" element={isAuth ? <Home /> : <Login />} />
      <Route path="/register" element={isAuth ? <Home /> : <Register />} />
      <Route path="/verify-otp" element={isAuth ? <Home /> : <VerifyOtp />} />
      <Route path="/token/:token" element={isAuth ? <Home /> : <Verify />} />
      <Route path="/dashboard" element={isAuth ? <Home /> : <Dashboard />} />
    </Routes>
  )
}

const App = () => {
  return (
    <AppProvider>
      <ErrorBoundary>
        <Router>
          <div className="p-4 text-black bg-white">APP RENDERED</div>
          <AppRoutes />
          <ToastContainer />
        </Router>
      </ErrorBoundary>
    </AppProvider>
  )
}

export default App