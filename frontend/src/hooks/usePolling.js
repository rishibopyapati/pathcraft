import { useState, useEffect, useRef } from 'react';
import apiService from '../services/api';

export const usePolling = (jobId, interval = 2000) => {
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!jobId) return;

    const poll = async () => {
      try {
        const statusData = await apiService.getJobStatus(jobId);
        setStatus(statusData);

        if (statusData.status === 'completed') {
          const resultData = await apiService.getJobResult(jobId);
          setResult(resultData);
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
        } else if (statusData.status === 'failed') {
          setError(statusData.error || 'Job failed');
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
        }
      } catch (err) {
        setError(err.message);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
        }
      }
    };

    // Initial poll
    poll();

    // Set up polling interval
    intervalRef.current = setInterval(poll, interval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [jobId, interval]);

  return { status, result, error };
};
