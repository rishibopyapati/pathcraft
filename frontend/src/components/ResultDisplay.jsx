import { CheckCircle2, FileText, Calendar, Sparkles, ExternalLink, RefreshCw, Trophy, Clock, RotateCcw, Share2, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import apiService from '../services/api';

const ResultDisplay = ({ result, onReset }) => {
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [missedDays, setMissedDays] = useState(1);
  const [rescheduleLoading, setRescheduleLoading] = useState(false);
  const [rescheduleMessage, setRescheduleMessage] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [myGroups, setMyGroups] = useState([]);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState('');

  const handleAutoReschedule = async () => {
    try {
      setRescheduleLoading(true);
      const response = await apiService.autoRescheduleLearningPath(result.job_id);
      
      if (response.rescheduled) {
        let message = `✅ ${response.message} New end date: ${response.new_end_date}`;
        if (response.calendar_updated) {
          message += `\n📅 ${response.updated_events} calendar events updated!`;
        } else if (response.calendar_message) {
          message += `\n⚠️ ${response.calendar_message}`;
        }
        setRescheduleMessage(message);
      } else {
        setRescheduleMessage(`✨ ${response.message}`);
      }
      
      setTimeout(() => setRescheduleMessage(''), 7000);
    } catch (error) {
      setRescheduleMessage(`❌ ${error.message}`);
    } finally {
      setRescheduleLoading(false);
    }
  };

  const handleManualReschedule = async () => {
    try {
      setRescheduleLoading(true);
      const response = await apiService.rescheduleLearningPath(result.job_id, missedDays);
      
      let message = `✅ ${response.message} New end date: ${response.new_end_date}`;
      if (response.calendar_updated) {
        message += `\n📅 ${response.updated_events} calendar events updated!`;
      } else if (response.calendar_message) {
        message += `\n⚠️ ${response.calendar_message}`;
      }
      
      setRescheduleMessage(message);
      setShowRescheduleModal(false);
      setTimeout(() => setRescheduleMessage(''), 7000);
    } catch (error) {
      setRescheduleMessage(`❌ ${error.message}`);
    } finally {
      setRescheduleLoading(false);
    }
  };

  const handleOpenShareModal = async () => {
    setShowShareModal(true);
    try {
      const groups = await apiService.getMyGroups();
      setMyGroups(groups);
    } catch (error) {
      console.error('Failed to load groups:', error);
      setMyGroups([]);
    }
  };

  const handleShareToGroup = async (groupId) => {
    try {
      setShareLoading(true);
      setShareMessage('');
      const response = await apiService.shareToGroup(groupId, result.job_id);
      setShareMessage(response.message || 'Learning path shared successfully!');
      setTimeout(() => {
        setShowShareModal(false);
        setShareMessage('');
      }, 2000);
    } catch (error) {
      setShareMessage(`❌ ${error.message}`);
    } finally {
      setShareLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="bg-white rounded-2xl shadow-2xl p-8 border border-green-100 animate-fadeIn">
        {/* Success Header */}
        <div className="text-center mb-10">
          <div className="inline-block bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-full mb-6 animate-bounce shadow-2xl">
            <Trophy className="w-16 h-16 text-white" />
          </div>
          
          <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-3">
            🎉 Learning Path Ready!
          </h2>
          
          <p className="text-xl text-gray-600">
            Your personalized <span className="font-semibold text-blue-600">{result.days}-day {result.topic}</span> journey awaits
          </p>
          
          {/* Confetti Animation */}
          <div className="mt-4">
            <div className="inline-flex gap-2">
              {['🎊', '✨', '🎯', '📚', '🚀'].map((emoji, i) => (
                <span
                  key={i}
                  className="text-2xl animate-bounce"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Google Doc Card */}
          <div className="group bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] cursor-pointer">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="bg-blue-600 p-3 rounded-lg group-hover:scale-110 transition-transform duration-300">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 mb-2 text-lg flex items-center gap-2">
                    Your Learning Document
                    <Sparkles className="w-4 h-4 text-yellow-500 animate-pulse" />
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Complete curriculum with daily modules, resources, and exercises
                  </p>
                  <a
                    href={result.document_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold group-hover:gap-3 transition-all duration-300"
                  >
                    Open Google Doc
                    <ExternalLink className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Events Card */}
          <div className="group bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 transition-all duration-300 hover:shadow-xl hover:scale-[1.02]">
            <div className="flex items-start gap-4">
              <div className="bg-green-600 p-3 rounded-lg group-hover:scale-110 transition-transform duration-300">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 mb-3 text-lg flex items-center gap-2">
                  Calendar Integration
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </h3>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-green-100">
                    <div className="bg-green-100 px-3 py-1 rounded-full">
                      <span className="font-bold text-green-700">{result.events_created}</span>
                    </div>
                    <span className="text-gray-700">events scheduled</span>
                  </div>
                  
                  <div className="bg-white p-3 rounded-lg border border-green-100">
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                      <span className="font-semibold">Start:</span>
                      <span>{new Date(result.start_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <span className="font-semibold">End:</span>
                      <span>{new Date(result.end_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                  </div>
                  
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                    <p className="text-sm text-gray-700 font-medium">
                      ⏰ Daily sessions: <span className="text-blue-700">11:00 AM - 1:00 PM</span> (2 hours)
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Share to Group Section */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-6">
            <h3 className="font-bold text-gray-800 mb-4 text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              Share with Your Study Group
            </h3>
            <p className="text-gray-600 mb-4">
              Share this learning path with your study groups so everyone can learn together!
            </p>
            
            <button
              onClick={handleOpenShareModal}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share to Group
            </button>

            {shareMessage && (
              <div className="mt-4 bg-white border-2 border-blue-200 rounded-lg p-3 text-center">
                <p className="text-blue-800 font-medium">{shareMessage}</p>
              </div>
            )}
          </div>

          {/* Reschedule Section */}
          {rescheduleMessage && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <p className="text-blue-800 font-medium whitespace-pre-line">{rescheduleMessage}</p>
            </div>
          )}

          <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border-2 border-orange-200 rounded-xl p-6">
            <h3 className="font-bold text-gray-800 mb-4 text-lg flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-600" />
              Missed Some Days? No Problem!
            </h3>
            <p className="text-gray-600 mb-4">
              Life happens! If you've fallen behind, we can automatically reschedule your learning path.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={handleAutoReschedule}
                disabled={rescheduleLoading}
                className="flex-1 bg-gradient-to-r from-orange-500 to-yellow-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-yellow-700 transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                {rescheduleLoading ? 'Rescheduling...' : 'Auto-Reschedule'}
              </button>
              
              <button
                onClick={() => setShowRescheduleModal(true)}
                disabled={rescheduleLoading}
                className="flex-1 bg-white border-2 border-orange-300 text-orange-700 py-3 px-4 rounded-lg font-semibold hover:bg-orange-50 transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Calendar className="w-4 h-4" />
                Manual Reschedule
              </button>
            </div>
          </div>

          {/* Next Steps Card */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
            <h3 className="font-bold text-gray-800 mb-4 text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              Your Next Steps
            </h3>
            <ul className="space-y-3">
              {[
                { icon: '📅', text: 'Check your Google Calendar for daily reminders and time blocks' },
                { icon: '📖', text: 'Follow the structured learning plan in your Google Doc' },
                { icon: '🎥', text: 'Explore curated YouTube tutorials and articles for each topic' },
                { icon: '✅', text: 'Track your progress and mark completed modules' },
                { icon: '💪', text: 'Stay consistent and adjust the pace to fit your schedule' }
              ].map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-gray-700 p-3 bg-white rounded-lg border border-purple-100 transition-all duration-300 hover:border-purple-300 hover:shadow-md hover:translate-x-2"
                >
                  <span className="text-2xl flex-shrink-0">{item.icon}</span>
                  <span className="pt-1">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Motivational Quote */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl p-6 text-center">
            <p className="text-lg font-medium mb-2">
              "The journey of a thousand miles begins with a single step."
            </p>
            <p className="text-sm opacity-90">- Lao Tzu</p>
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="w-full mt-8 bg-gradient-to-r from-gray-600 to-gray-700 text-white py-4 px-6 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300 transform hover:scale-[1.02] active:scale-95 shadow-lg flex items-center justify-center gap-2 group"
        >
          <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
          Create Another Learning Path
        </button>
      </div>

      {/* Share to Group Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Share2 className="w-6 h-6 text-blue-600" />
              Share to Group
            </h2>
            
            {myGroups.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">
                  You're not in any groups yet. Create or join a group first!
                </p>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-gray-600 mb-6">
                  Select a group to share your learning path with:
                </p>
                
                <div className="space-y-3 max-h-96 overflow-y-auto mb-6">
                  {myGroups.map((group) => (
                    <button
                      key={group.id}
                      onClick={() => handleShareToGroup(group.id)}
                      disabled={shareLoading}
                      className="w-full p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg hover:border-blue-400 transition-all duration-300 text-left disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">
                            {group.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {group.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Users className="w-3 h-3" />
                            <span>{group.member_count} members</span>
                          </div>
                        </div>
                        <Share2 className="w-5 h-5 text-blue-500 group-hover:scale-110 transition-transform" />
                      </div>
                    </button>
                  ))}
                </div>

                {shareLoading && (
                  <div className="text-center py-2 text-blue-600 font-medium">
                    Sharing learning path...
                  </div>
                )}

                {shareMessage && (
                  <div className="text-center py-2 font-medium">
                    {shareMessage}
                  </div>
                )}

                <button
                  onClick={() => setShowShareModal(false)}
                  disabled={shareLoading}
                  className="w-full px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Manual Reschedule Modal */}
      {showRescheduleModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Manual Reschedule</h2>
            <p className="text-gray-600 mb-6">
              How many days did you miss? We'll extend your learning path accordingly.
            </p>
            
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Missed Days
              </label>
              <input
                type="number"
                min="1"
                max="30"
                value={missedDays}
                onChange={(e) => setMissedDays(parseInt(e.target.value))}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none text-center text-2xl font-bold"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowRescheduleModal(false)}
                className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
              >
                Cancel
              </button>
              <button
                onClick={handleManualReschedule}
                disabled={rescheduleLoading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-yellow-600 text-white rounded-lg font-semibold hover:from-orange-600 hover:to-yellow-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {rescheduleLoading ? 'Rescheduling...' : 'Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultDisplay;