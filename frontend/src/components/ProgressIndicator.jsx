import { Loader2, AlertCircle, Sparkles, Brain, Rocket } from 'lucide-react';

const ProgressIndicator = ({ status, error }) => {
  const getStatusMessage = () => {
    switch (status?.status) {
      case 'pending':
        return { text: 'Initializing your learning journey...', icon: Rocket };
      case 'processing':
        return { text: 'AI is crafting your personalized curriculum...', icon: Brain };
      default:
        return { text: 'Processing your request...', icon: Sparkles };
    }
  };

  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-red-100 animate-fadeIn">
          <div className="text-center">
            <div className="bg-red-100 p-6 rounded-full inline-block mb-6 animate-pulse">
              <AlertCircle className="w-16 h-16 text-red-600" />
            </div>
            
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Oops! Hit a Snag
            </h2>
            
            <p className="text-gray-600 mb-6 bg-red-50 p-4 rounded-lg border border-red-200">
              {error}
            </p>
            
            <button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-8 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg font-semibold"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { text, icon: StatusIcon } = getStatusMessage();
  const progress = status?.progress || 0;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-8 border border-blue-100 animate-fadeIn">
        <div className="text-center">
          {/* Animated Icon */}
          <div className="mb-8 relative">
            <div className="inline-block bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-full animate-pulse shadow-2xl">
              <StatusIcon className="w-12 h-12 text-white animate-bounce" />
            </div>
            
            {/* Orbiting dots */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 relative">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="absolute w-3 h-3 bg-blue-600 rounded-full animate-spin"
                    style={{
                      top: '50%',
                      left: '50%',
                      animationDuration: '3s',
                      animationDelay: `${i * 1}s`,
                      transformOrigin: `${16 + i * 8}px 0`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-6 animate-pulse">
            {text}
          </h2>
          
          {/* Enhanced Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-4 mb-4 overflow-hidden shadow-inner">
            <div
              className="h-4 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              {/* Shimmer effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 animate-shimmer"></div>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-2 mb-8">
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
            <p className="text-xl font-semibold text-gray-700">
              {progress}% Complete
            </p>
          </div>
          
          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            {[
              { label: 'Analyzing', emoji: '🔍', color: 'blue' },
              { label: 'Organizing', emoji: '📚', color: 'indigo' },
              { label: 'Optimizing', emoji: '⚡', color: 'purple' }
            ].map((step, index) => (
              <div
                key={index}
                className={`p-4 rounded-xl border transition-all duration-500 ${
                  progress > (index + 1) * 30
                    ? `bg-${step.color}-50 border-${step.color}-200 scale-105`
                    : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="text-3xl mb-2">{step.emoji}</div>
                <div className="text-sm font-medium text-gray-700">{step.label}</div>
              </div>
            ))}
          </div>
          
          {/* Tips Section */}
          <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
            <p className="text-gray-700 font-medium mb-2">💡 Did you know?</p>
            <p className="text-sm text-gray-600">
              Personalized learning paths can improve retention by up to 60%
            </p>
          </div>
          
          <div className="mt-6 space-y-2 text-sm text-gray-500">
            <p className="flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              This usually takes 1-2 minutes
            </p>
            <p className="font-medium">Please don't close this page</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressIndicator;