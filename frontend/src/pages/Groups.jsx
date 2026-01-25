import { useState, useEffect } from 'react';
import { Users, Search, Plus, MessageCircle, BookOpen, UserPlus, X, Key, Copy } from 'lucide-react';
import apiService from '../services/api';

export default function GroupsPage() {
  const [groups, setGroups] = useState([]);
  const [myGroups, setMyGroups] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinByCodeModal, setShowJoinByCodeModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('browse'); // browse, mygroups

  const [newGroup, setNewGroup] = useState({
    name: '',
    description: '',
    topic: '',
    is_public: true,
    max_members: 50
  });

  useEffect(() => {
    loadGroups();
    loadMyGroups();
  }, []);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await apiService.getGroups(searchQuery);
      setGroups(data);
    } catch (error) {
      console.error('Failed to load groups:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyGroups = async () => {
    try {
      const data = await apiService.getMyGroups();
      setMyGroups(data);
    } catch (error) {
      console.error('Failed to load my groups:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadGroups();
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      await apiService.createGroup(newGroup);
      setShowCreateModal(false);
      setNewGroup({
        name: '',
        description: '',
        topic: '',
        is_public: true,
        max_members: 50
      });
      loadGroups();
      loadMyGroups();
    } catch (error) {
      alert('Failed to create group: ' + error.message);
    }
  };

  const handleJoinGroup = async (groupId) => {
    try {
      await apiService.joinGroup(groupId);
      loadGroups();
      loadMyGroups();
      alert('Successfully joined the group!');
    } catch (error) {
      alert('Failed to join group: ' + error.message);
    }
  };

  const handleLeaveGroup = async (groupId) => {
    if (!confirm('Are you sure you want to leave this group?')) return;
    
    try {
      await apiService.leaveGroup(groupId);
      loadGroups();
      loadMyGroups();
      setSelectedGroup(null);
    } catch (error) {
      alert('Failed to leave group: ' + error.message);
    }
  };

  const handleJoinByCode = async (e) => {
    e.preventDefault();
    try {
      const result = await apiService.joinGroupByCode(joinCode.toUpperCase());
      setShowJoinByCodeModal(false);
      setJoinCode('');
      loadGroups();
      loadMyGroups();
      alert(`Successfully joined ${result.group.name}!`);
    } catch (error) {
      alert('Failed to join group: ' + error.message);
    }
  };

  const copyJoinCode = (code) => {
    navigator.clipboard.writeText(code);
    alert('Join code copied to clipboard!');
  };

  const GroupCard = ({ group, isMember }) => (
    <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-gray-100 hover:shadow-xl transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2">{group.name}</h3>
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
            {group.topic}
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Users className="w-5 h-5" />
          <span className="font-semibold">{group.member_count}/{group.max_members}</span>
        </div>
      </div>

      <p className="text-gray-600 mb-4 line-clamp-2">{group.description}</p>

      {isMember && group.join_code && (
        <div className="mb-4 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600 font-semibold mb-1">Join Code</p>
              <p className="text-lg font-bold text-purple-700">{group.join_code}</p>
            </div>
            <button
              onClick={() => copyJoinCode(group.join_code)}
              className="p-2 bg-white rounded-lg hover:bg-purple-100 transition-all duration-300"
              title="Copy join code"
            >
              <Copy className="w-4 h-4 text-purple-600" />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-1">Share this code with others to invite them</p>
        </div>
      )}

      <div className="flex gap-2">
        {isMember ? (
          <>
            <button
              onClick={() => setSelectedGroup(group)}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
            >
              <MessageCircle className="w-4 h-4" />
              Open
            </button>
            <button
              onClick={() => handleLeaveGroup(group.id)}
              className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-semibold hover:bg-red-200 transition-all duration-300"
            >
              Leave
            </button>
          </>
        ) : (
          <button
            onClick={() => handleJoinGroup(group.id)}
            disabled={group.member_count >= group.max_members}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 px-4 rounded-lg font-semibold hover:from-green-600 hover:to-emerald-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserPlus className="w-4 h-4" />
            {group.member_count >= group.max_members ? 'Full' : 'Join Group'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-xl">
                <Users className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Study Groups
                </h1>
                <p className="text-gray-600">Collaborate and learn together</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowJoinByCodeModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-pink-700 transition-all duration-300 shadow-lg"
              >
                <Key className="w-5 h-5" />
                Join by Code
              </button>
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 shadow-lg"
              >
                <Plus className="w-5 h-5" />
                Create Group
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mt-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('browse')}
              className={`pb-3 px-4 font-semibold transition-all duration-300 ${
                activeTab === 'browse'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Browse Groups
            </button>
            <button
              onClick={() => setActiveTab('mygroups')}
              className={`pb-3 px-4 font-semibold transition-all duration-300 ${
                activeTab === 'mygroups'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              My Groups ({myGroups.length})
            </button>
          </div>
        </div>

        {/* Search */}
        {activeTab === 'browse' && (
          <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search groups by name, topic, or description..."
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all duration-300"
                />
              </div>
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Groups Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === 'browse' ? (
            groups.length > 0 ? (
              groups.map((group) => (
                <GroupCard
                  key={group.id}
                  group={group}
                  isMember={myGroups.some(g => g.id === group.id)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                No groups found. Try a different search or create a new group!
              </div>
            )
          ) : (
            myGroups.length > 0 ? (
              myGroups.map((group) => (
                <GroupCard key={group.id} group={group} isMember={true} />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                You haven't joined any groups yet. Browse and join groups to get started!
              </div>
            )
          )}
        </div>
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Create Study Group</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Group Name
                </label>
                <input
                  type="text"
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  required
                  minLength={3}
                  maxLength={100}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Topic
                </label>
                <input
                  type="text"
                  value={newGroup.topic}
                  onChange={(e) => setNewGroup({ ...newGroup, topic: e.target.value })}
                  placeholder="e.g., Web Development, Python, Data Science"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  rows={3}
                  required
                  minLength={10}
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Max Members
                </label>
                <input
                  type="number"
                  value={newGroup.max_members}
                  onChange={(e) => setNewGroup({ ...newGroup, max_members: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                  min={2}
                  max={100}
                  required
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition-all duration-300"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join by Code Modal */}
      {showJoinByCodeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Join by Code
              </h2>
              <button
                onClick={() => setShowJoinByCodeModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleJoinByCode} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Enter Join Code
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="w-full pl-10 pr-4 py-3 border-2 border-purple-200 rounded-lg focus:border-purple-500 focus:outline-none text-center text-2xl font-bold tracking-wider"
                    placeholder="ABC123"
                    required
                    maxLength={6}
                    pattern="[A-Z0-9]{6}"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">Enter the 6-character code shared by a group member</p>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowJoinByCodeModal(false);
                    setJoinCode('');
                  }}
                  className="flex-1 px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-all duration-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all duration-300"
                >
                  Join Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group Detail Modal - You can implement this with messaging features */}
      {selectedGroup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">{selectedGroup.name}</h2>
                <p className="text-gray-600 mt-1">{selectedGroup.description}</p>
              </div>
              <button
                onClick={() => setSelectedGroup(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="text-center py-8 text-gray-500">
              Group messaging feature coming soon!<br />
              You can share learning paths and collaborate with members here.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
