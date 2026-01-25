import { useState, useEffect } from 'react';
import { Clock, FileText, CheckCircle2, XCircle, Loader2, Calendar, BookOpen, ArrowLeft } from 'lucide-react';
import apiService from '../services/api';

const History = ({ onBack }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobResult, setJobResult] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const jobs = await apiService.getHistory();
      setHistory(jobs);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const viewJobDetails = async (jobId) => {
    try {
      const result = await apiService.getJobResult(jobId);
      setJobResult(result);
      setSelectedJob(jobId);
    } catch (err) {
      setError('Failed to load job details');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'processing':
        return <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      processing: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800'
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading your learning history...</p>
        </div>
      </div>
    );
  }

  if (selectedJob && jobResult) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => {
              setSelectedJob(null);
              setJobResult(null);
            }}
            className="mb-6 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to History
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">Learning Path Details</h2>
            
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-2">Topic</h3>
                <p className="text-2xl font-bold text-blue-600">{jobResult.topic}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Duration
                  </h3>
                  <p className="text-xl font-bold text-green-600">{jobResult.days} days</p>
                </div>

                <div className="bg-purple-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Events Created
                  </h3>
                  <p className="text-xl font-bold text-purple-600">{jobResult.events_created}</p>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-700 mb-2">Timeline</h3>
                <p className="text-gray-600">
                  <span className="font-semibold">Start:</span> {new Date(jobResult.start_date).toLocaleDateString()}
                </p>
                {jobResult.end_date && (
                  <p className="text-gray-600">
                    <span className="font-semibold">End:</span> {new Date(jobResult.end_date).toLocaleDateString()}
                  </p>
                )}
              </div>

              {jobResult.document_url && (
                <a
                  href={jobResult.document_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 text-center flex items-center justify-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  Open Learning Document
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <button
            onClick={onBack}
            className="mb-4 flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Dashboard
          </button>
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
            Learning Path History
          </h1>
          <p className="text-gray-600">View all your generated learning paths</p>
        </div>

        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {history.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No Learning Paths Yet</h2>
            <p className="text-gray-600 mb-6">Create your first learning path to get started!</p>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105"
            >
              Create Learning Path
            </button>
          </div>
        ) : (
          <div className="grid gap-4">
            {history.map((job) => (
              <div
                key={job.job_id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all duration-300 transform hover:scale-[1.01]"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getStatusIcon(job.status)}
                      <h3 className="text-xl font-bold text-gray-800">
                        Learning Path
                      </h3>
                      {getStatusBadge(job.status)}
                    </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Created: {formatDate(job.created_at)}
                      </p>
                      {job.updated_at !== job.created_at && (
                        <p className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Updated: {formatDate(job.updated_at)}
                        </p>
                      )}
                      {job.status === 'processing' && (
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${job.progress}%` }}
                            ></div>
                          </div>
                          <span className="font-semibold">{job.progress}%</span>
                        </div>
                      )}
                      {job.error && (
                        <p className="text-red-600 bg-red-50 p-2 rounded">{job.error}</p>
                      )}
                    </div>
                  </div>

                  {job.status === 'completed' && (
                    <button
                      onClick={() => viewJobDetails(job.job_id)}
                      className="ml-4 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
