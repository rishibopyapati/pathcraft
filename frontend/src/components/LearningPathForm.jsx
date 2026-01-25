import { useState } from 'react';
import { useLearningPath } from '../hooks/useLearningPath';
import { usePolling } from '../hooks/usePolling';
import { BookOpen, Calendar, Clock, Sparkles, TrendingUp, Target } from 'lucide-react';
import ProgressIndicator from './ProgressIndicator';
import ResultDisplay from './ResultDisplay';

const LearningPathForm = () => {
  const [formData, setFormData] = useState({
    topic: '',
    days: 7,
    start_date: 'today',
  });
  const [focusedField, setFocusedField] = useState(null);

  const { createLearningPath, loading, error: submitError, jobId } = useLearningPath();
  const { status, result, error: pollingError } = usePolling(jobId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createLearningPath(formData);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'days' ? parseInt(value, 10) : value,
    }));
  };

  const handleReset = () => {
    window.location.reload();
  };

  if (result) {
    return <ResultDisplay result={result} onReset={handleReset} />;
  }

  if (status) {
    return <ProgressIndicator status={status} error={pollingError} />;
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-8 transform transition-all duration-500 hover:shadow-3xl border border-gray-100">
        {/* Header with Icon */}
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-to-br from-blue-500 to-indigo-600 p-4 rounded-2xl mb-4 transform transition-all duration-300 hover:scale-110 hover:rotate-3">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            PathCraft AI
          </h1>
          <p className="text-gray-600">Transform your learning journey with AI-powered personalization</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Topic Input */}
          <div className="group">
            <label 
              htmlFor="topic" 
              className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2 transition-all duration-300"
            >
              <BookOpen className={`w-5 h-5 transition-all duration-300 ${focusedField === 'topic' ? 'text-blue-600 scale-110' : 'text-gray-400'}`} />
              What do you want to master?
            </label>
            <div className="relative">
              <input
                type="text"
                id="topic"
                name="topic"
                value={formData.topic}
                onChange={handleChange}
                onFocus={() => setFocusedField('topic')}
                onBlur={() => setFocusedField(null)}
                placeholder="e.g., React, Python, Machine Learning, Digital Marketing"
                required
                minLength={3}
                maxLength={200}
                className={`w-full px-4 py-3 border rounded-xl transition-all duration-300 focus:outline-none
                  ${focusedField === 'topic' ? 'border-blue-500 ring-4 ring-blue-100 shadow-lg scale-[1.02]' : 'border-gray-300 hover:border-blue-300'}
                  bg-white`}
              />
              <div className={`absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-300 ${focusedField === 'topic' ? 'w-full' : 'w-0'}`}></div>
            </div>
          </div>

          {/* Days Input */}
          <div className="group">
            <label 
              htmlFor="days" 
              className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"
            >
              <Clock className={`w-5 h-5 transition-all duration-300 ${focusedField === 'days' ? 'text-blue-600 scale-110' : 'text-gray-400'}`} />
              Learning Duration (Days)
            </label>
            <div className="relative">
              <input
                type="number"
                id="days"
                name="days"
                value={formData.days}
                onChange={handleChange}
                onFocus={() => setFocusedField('days')}
                onBlur={() => setFocusedField(null)}
                min={1}
                max={90}
                required
                className={`w-full px-4 py-3 border rounded-xl transition-all duration-300 focus:outline-none
                  ${focusedField === 'days' ? 'border-blue-500 ring-4 ring-blue-100 shadow-lg scale-[1.02]' : 'border-gray-300 hover:border-blue-300'}
                  bg-white`}
              />
              <div className="mt-2 flex gap-2">
                {[7, 14, 30].map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, days: day }))}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300 transform hover:scale-105
                      ${formData.days === day 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                  >
                    {day} days
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Start Date Select */}
          <div className="group">
            <label 
              htmlFor="start_date" 
              className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2"
            >
              <Calendar className={`w-5 h-5 transition-all duration-300 ${focusedField === 'start_date' ? 'text-blue-600 scale-110' : 'text-gray-400'}`} />
              When do you want to begin?
            </label>
            <select
              id="start_date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              onFocus={() => setFocusedField('start_date')}
              onBlur={() => setFocusedField(null)}
              className={`w-full px-4 py-3 border rounded-xl transition-all duration-300 focus:outline-none cursor-pointer
                ${focusedField === 'start_date' ? 'border-blue-500 ring-4 ring-blue-100 shadow-lg' : 'border-gray-300 hover:border-blue-300'}
                bg-white`}
            >
              <option value="today">🚀 Today - Start immediately</option>
              <option value="tomorrow">📅 Tomorrow - Give me a day</option>
              <option value="next Monday">📆 Next Monday - Weekend prep</option>
            </select>
          </div>

          {/* Error Display */}
          {(submitError || pollingError) && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg animate-shake">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <span>{submitError || pollingError}</span>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-semibold 
              hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed 
              transition-all duration-300 transform hover:scale-[1.02] hover:shadow-2xl active:scale-95
              flex items-center justify-center gap-2 group"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Crafting Your Path...
              </>
            ) : (
              <>
                <Target className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                Generate My Learning Path
              </>
            )}
          </button>
        </form>

        {/* Benefits Section */}
        <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            What You'll Get
          </h3>
          <ul className="space-y-3">
            {[
              { icon: '📄', text: 'Structured Google Doc with daily learning modules' },
              { icon: '📅', text: 'Auto-scheduled calendar events (11:00 AM - 1:00 PM)' },
              { icon: '🎥', text: 'Curated YouTube tutorials and articles' },
              { icon: '🎯', text: 'Progress tracking and milestone checkpoints' }
            ].map((item, index) => (
              <li 
                key={index}
                className="flex items-start gap-3 text-gray-700 transform transition-all duration-300 hover:translate-x-2 hover:text-blue-700"
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="pt-1">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LearningPathForm;