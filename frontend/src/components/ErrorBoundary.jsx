import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, isResetting: false }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
  }

  resetError = () => {
    this.setState({ isResetting: true })
    setTimeout(() => {
      this.setState({ hasError: false, error: null, isResetting: false })
    }, 300)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 p-6">
          <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-2xl border border-red-100 transform transition-all duration-500 hover:scale-105">
            <div className="flex flex-col items-center text-center">
              <div className="bg-red-100 p-4 rounded-full mb-6 animate-pulse">
                <AlertTriangle className="w-12 h-12 text-red-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                Oops! Something Went Wrong
              </h2>
              
              <p className="text-red-700 mb-6 bg-red-50 p-3 rounded-lg border border-red-200">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>
              
              <button
                onClick={this.resetError}
                disabled={this.state.isResetting}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:from-red-700 hover:to-red-800 disabled:opacity-50 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl"
              >
                <RefreshCw className={`w-5 h-5 ${this.state.isResetting ? 'animate-spin' : ''}`} />
                {this.state.isResetting ? 'Resetting...' : 'Try Again'}
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}