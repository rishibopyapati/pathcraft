import { useState } from 'react';
import apiService from '../services/api';

export const useLearningPath = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [jobId, setJobId] = useState(null);

  const createLearningPath = async (data) => {
    setLoading(true);
    setError(null);

    try {
      const response = await apiService.createLearningPath(data);
      setJobId(response.job_id);
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createLearningPath,
    loading,
    error,
    jobId,
  };
};
