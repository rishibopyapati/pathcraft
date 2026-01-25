import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Mail, Lock, LogIn, Sparkles, ArrowRight } from 'lucide-react';

const Login = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      // Login successful - AuthContext will handle the state change
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-96 h-96 bg-white opacity-10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-300 opacity-10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md relative z-10 transform transition-all duration-500 hover:scale-[1.02]">
        {/* Logo/Icon */}
        <div className="text-center mb-6">
          <div className="inline-block bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl mb-4 transform transition-all duration-300 hover:rotate-12 shadow-xl">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Welcome Back!
          </h1>
          <p className="text-gray-600">Login to continue your learning journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Field */}
          <div>
            <label 
              htmlFor="email" 
              className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"
            >
              <Mail className={`w-4 h-4 transition-all duration-300 ${focusedField === 'email' ? 'text-blue-600' : 'text-gray-400'}`} />
              Email Address
            </label>
            <div className="relative">
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                placeholder="you@example.com"
                required
                className={`w-full px-4 py-3 border rounded-xl transition-all duration-300 focus:outline-none
                  ${focusedField === 'email' ? 'border-blue-500 ring-4 ring-blue-100 shadow-lg' : 'border-gray-300 hover:border-blue-300'}
                  bg-white`}
              />
              <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ${focusedField === 'email' ? 'w-full' : 'w-0'}`}></div>
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label 
              htmlFor="password" 
              className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"
            >
              <Lock className={`w-4 h-4 transition-all duration-300 ${focusedField === 'password' ? 'text-blue-600' : 'text-gray-400'}`} />
              Password
            </label>
            <div className="relative">
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                placeholder="••••••••"
                required
                minLength={6}
                className={`w-full px-4 py-3 border rounded-xl transition-all duration-300 focus:outline-none
                  ${focusedField === 'password' ? 'border-blue-500 ring-4 ring-blue-100 shadow-lg' : 'border-gray-300 hover:border-blue-300'}
                  bg-white`}
              />
              <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ${focusedField === 'password' ? 'w-full' : 'w-0'}`}></div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg animate-shake flex items-center gap-2">
              <span>⚠️</span>
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold 
              hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed 
              transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg hover:shadow-xl
              flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Logging in...
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                Login
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
              </>
            )}
          </button>
        </form>

        {/* Sign Up Link */}
        <p className="mt-6 text-center text-gray-600">
          Don't have an account?{' '}
          <button 
            onClick={onSwitchToRegister}
            className="text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-300 hover:underline inline-flex items-center gap-1 group"
          >
            Sign Up
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
          </button>
        </p>

        {/* Divider */}
        <div className="mt-6 flex items-center gap-4">
          <div className="flex-1 h-px bg-gray-300"></div>
          <span className="text-sm text-gray-500">Secure Login</span>
          <div className="flex-1 h-px bg-gray-300"></div>
        </div>
      </div>
    </div>
  );
};

export default Login;