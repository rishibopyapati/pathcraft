import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import LearningPathForm from './components/LearningPathForm';
import GroupsPage from './pages/Groups';
import HistoryPage from './pages/History';
import { Sparkles, LogOut, Loader2, ChevronDown, Trophy, Calendar, BookOpen, Target, Zap, Users, History } from 'lucide-react';
import { useState } from 'react';
import './styles/global.css';

function MainContent() {
  const { user, loading, logout } = useAuth();
  const [openAccordion, setOpenAccordion] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard'); // dashboard, groups, history
  const [authMode, setAuthMode] = useState('login'); // login or register

  const toggleAccordion = (index) => {
    setOpenAccordion(openAccordion === index ? null : index);
  };

  const accordionData = [
    {
      icon: Trophy,
      title: 'How PathCraft AI Works',
      color: 'blue',
      content: [
        '🎯 Choose your learning topic and timeframe',
        '🤖 Our AI analyzes and creates a personalized curriculum',
        '📅 Automatic calendar scheduling for consistent learning',
        '📚 Get curated resources, tutorials, and exercises',
        '✅ Track your progress and achieve your goals'
      ]
    },
    {
      icon: Zap,
      title: 'Key Features',
      color: 'indigo',
      content: [
        '✨ AI-powered curriculum generation',
        '📄 Structured Google Docs with daily modules',
        '🗓️ Auto-scheduled calendar events (2 hours daily)',
        '🎥 Curated YouTube videos and articles',
        '📊 Progress tracking and milestones',
        '🔄 Flexible scheduling options'
      ]
    },
    {
      icon: Target,
      title: 'Best Practices',
      color: 'purple',
      content: [
        '⏰ Dedicate consistent time each day',
        '📝 Take notes and create summaries',
        '🛠️ Practice with hands-on projects',
        '🔄 Review previous topics regularly',
        '💪 Stay committed to the schedule',
        '🤝 Join communities for support'
      ]
    },
    {
      icon: Users,
      title: 'Popular Learning Paths',
      color: 'green',
      content: [
        '💻 Web Development (React, Node.js, Full Stack)',
        '🐍 Python Programming (Data Science, ML, Backend)',
        '📱 Mobile Development (React Native, Flutter)',
        '🎨 UI/UX Design (Figma, Design Principles)',
        '☁️ Cloud Computing (AWS, Azure, DevOps)',
        '📊 Data Science & Machine Learning'
      ]
    }
  ];

  const colorClasses = {
    blue: {
      bg: 'from-blue-500 to-blue-600',
      border: 'border-blue-200',
      text: 'text-blue-600',
      bgLight: 'bg-blue-50',
      hoverBg: 'hover:bg-blue-100'
    },
    indigo: {
      bg: 'from-indigo-500 to-indigo-600',
      border: 'border-indigo-200',
      text: 'text-indigo-600',
      bgLight: 'bg-indigo-50',
      hoverBg: 'hover:bg-indigo-100'
    },
    purple: {
      bg: 'from-purple-500 to-purple-600',
      border: 'border-purple-200',
      text: 'text-purple-600',
      bgLight: 'bg-purple-50',
      hoverBg: 'hover:bg-purple-100'
    },
    green: {
      bg: 'from-green-500 to-green-600',
      border: 'border-green-200',
      text: 'text-green-600',
      bgLight: 'bg-green-50',
      hoverBg: 'hover:bg-green-100'
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block bg-white p-6 rounded-2xl shadow-2xl mb-4">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
          </div>
          <p className="text-xl text-gray-600 font-medium animate-pulse">Loading PathCraft AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === 'login' 
      ? <Login onSwitchToRegister={() => setAuthMode('register')} />
      : <Register onSwitchToLogin={() => setAuthMode('login')} />;
  }

  if (currentPage === 'groups') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold"
              >
                <Sparkles className="w-5 h-5" />
                PathCraft AI
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentPage('dashboard')}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-semibold"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => setCurrentPage('groups')}
                  className="px-4 py-2 text-blue-600 border-b-2 border-blue-600 font-semibold"
                >
                  Groups
                </button>
                <button
                  onClick={() => setCurrentPage('history')}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-semibold"
                >
                  History
                </button>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
        <GroupsPage />
      </div>
    );
  }

  if (currentPage === 'history') {
    return <HistoryPage onBack={() => setCurrentPage('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 opacity-20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 opacity-20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="max-w-6xl mx-auto px-4 relative z-10">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100 transform transition-all duration-300 hover:shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl shadow-lg transform transition-all duration-300 hover:rotate-12">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Welcome to PathCraft AI
                </h1>
                <p className="text-gray-600 mt-1">
                  Hello, <span className="font-semibold text-blue-600">{user.email}</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentPage('history')}
                className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2.5 px-6 rounded-xl font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg group"
              >
                <History className="w-4 h-4" />
                History
              </button>
              
              <button
                onClick={() => setCurrentPage('groups')}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-2.5 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg group"
              >
                <Users className="w-4 h-4" />
                Study Groups
              </button>
              
              <button
                onClick={logout}
                className="flex items-center gap-2 bg-gradient-to-r from-gray-600 to-gray-700 text-white py-2.5 px-6 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg group"
              >
                <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Accordion Section */}
        <div className="mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Everything You Need to Know
            </h2>
            <p className="text-gray-600">Click to explore features, tips, and more</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {accordionData.map((item, index) => {
              const Icon = item.icon;
              const colors = colorClasses[item.color];
              const isOpen = openAccordion === index;

              return (
                <div
                  key={index}
                  className={`bg-white rounded-xl shadow-lg border-2 ${colors.border} overflow-hidden transition-all duration-300 ${
                    isOpen ? 'ring-4 ring-opacity-20' : ''
                  }`}
                  style={{ ringColor: isOpen ? colors.text : 'transparent' }}
                >
                  {/* Accordion Header */}
                  <button
                    onClick={() => toggleAccordion(index)}
                    className={`w-full p-5 flex items-center justify-between ${colors.hoverBg} transition-all duration-300 group`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`bg-gradient-to-br ${colors.bg} p-2.5 rounded-lg shadow-md transform transition-all duration-300 ${
                        isOpen ? 'scale-110 rotate-12' : 'group-hover:scale-105'
                      }`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className={`font-bold text-gray-800 ${isOpen ? colors.text : ''} transition-colors duration-300`}>
                        {item.title}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 ${colors.text} transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Accordion Content */}
                  <div
                    className={`transition-all duration-300 ease-in-out ${
                      isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    } overflow-hidden`}
                  >
                    <div className={`p-5 ${colors.bgLight} border-t ${colors.border}`}>
                      <ul className="space-y-3">
                        {item.content.map((point, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-3 text-gray-700 transform transition-all duration-300 hover:translate-x-2"
                            style={{ 
                              animationDelay: `${idx * 50}ms`,
                              animation: isOpen ? 'slideIn 0.3s ease-out forwards' : 'none'
                            }}
                          >
                            <span className="flex-shrink-0 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-sm">
                              <span className="text-xs font-bold" style={{ color: colors.text }}>
                                {idx + 1}
                              </span>
                            </span>
                            <span className="pt-0.5">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Form */}
        <LearningPathForm />
      </div>

      <style jsx>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}

export default App;