import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, User, Sparkles } from 'lucide-react';
import LearningPathForm from '../components/LearningPathForm';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 opacity-20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 opacity-20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100 transform transition-all duration-300 hover:shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl shadow-lg">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                  Welcome to PathCraft AI
                </h1>
                <div className="flex items-center gap-2 mt-1">
                  <User className="w-4 h-4 text-gray-400" />
                  <p className="text-gray-600">{user?.email}</p>
                </div>
              </div>
            </div>
            
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white py-2.5 px-6 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg group"
            >
              <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
              Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { icon: '🎯', label: 'Active Paths', value: '0', color: 'blue' },
            { icon: '📚', label: 'Resources', value: '0', color: 'indigo' },
            { icon: '⏱️', label: 'Hours Planned', value: '0', color: 'purple' }
          ].map((stat, index) => (
            <div
              key={index}
              className={`bg-white rounded-xl shadow-lg p-6 border border-${stat.color}-100 transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer group`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-800 group-hover:scale-110 transition-transform duration-300">
                    {stat.value}
                  </p>
                </div>
                <div className="text-5xl group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Main Content */}
        <LearningPathForm />

        {/* Footer Tips */}
        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <span className="text-2xl">💡</span>
            Pro Tips for Better Learning
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Set aside dedicated time each day for focused learning',
              'Review previous day\'s material before starting new topics',
              'Take notes and create summaries in your own words',
              'Practice consistently with hands-on projects'
            ].map((tip, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 hover:border-blue-300 transition-all duration-300 hover:shadow-md"
              >
                <span className="text-blue-600 font-bold">{index + 1}.</span>
                <span className="text-gray-700 text-sm">{tip}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;