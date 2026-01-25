import { API_ENDPOINTS, API_BASE_URL } from '../config';

class ApiService {
  getAuthHeaders() {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  async login(email, password) {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const response = await fetch(API_ENDPOINTS.login, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }

    return response.json();
  }

  async register(email, password) {
    const response = await fetch(API_ENDPOINTS.register, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Registration failed');
    }

    return response.json();
  }

  async createLearningPath(data) {
    const response = await fetch(API_ENDPOINTS.createLearningPath, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create learning path');
    }

    return response.json();
  }

  async getJobStatus(jobId) {
    const response = await fetch(API_ENDPOINTS.getJobStatus(jobId), {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to get job status');
    }

    return response.json();
  }

  async getJobResult(jobId) {
    const response = await fetch(API_ENDPOINTS.getJobResult(jobId), {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to get job result');
    }

    return response.json();
  }

  async getHistory() {
    const response = await fetch(API_ENDPOINTS.history, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to get history');
    }

    return response.json();
  }

  async rescheduleLearningPath(jobId, missedDays) {
    const response = await fetch(`${API_BASE_URL}/api/learning-path/${jobId}/reschedule`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ job_id: jobId, missed_days: missedDays }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to reschedule learning path');
    }

    return response.json();
  }

  async autoRescheduleLearningPath(jobId) {
    const response = await fetch(`${API_BASE_URL}/api/learning-path/${jobId}/auto-reschedule`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to auto-reschedule learning path');
    }

    return response.json();
  }

  // Groups API
  async getGroups(search = '') {
    const url = search 
      ? `${API_BASE_URL}/api/groups?search=${encodeURIComponent(search)}`
      : `${API_BASE_URL}/api/groups`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Failed to fetch groups');
    }
    
    return response.json();
  }

  async getMyGroups() {
    const response = await fetch(`${API_BASE_URL}/api/groups/my-groups`, {
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch my groups');
    }
    
    return response.json();
  }

  async createGroup(groupData) {
    const response = await fetch(`${API_BASE_URL}/api/groups`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(groupData),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to create group');
    }
    
    return response.json();
  }

  async joinGroup(groupId) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/join`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to join group');
    }
    
    return response.json();
  }

  async leaveGroup(groupId) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/leave`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to leave group');
    }
    
    return response.json();
  }

  async shareToGroup(groupId, learningPathId) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/share-path/${learningPathId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to share learning path');
    }
    
    return response.json();
  }

  async getGroupMessages(groupId) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/messages`, {
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch messages');
    }
    
    return response.json();
  }

  async sendGroupMessage(groupId, message) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/messages`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ message }),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to send message');
    }
    
    return response.json();
  }

  async joinGroupByCode(joinCode) {
    const response = await fetch(`${API_BASE_URL}/api/groups/join-by-code?join_code=${encodeURIComponent(joinCode)}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to join group');
    }
    
    return response.json();
  }

  async shareLearningPathToGroup(groupId, pathId) {
    const response = await fetch(`${API_BASE_URL}/api/groups/${groupId}/share-path/${pathId}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to share learning path');
    }
    
    return response.json();
  }
}

export default new ApiService();
