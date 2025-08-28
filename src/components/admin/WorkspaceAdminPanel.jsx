import React, { useState, useMemo } from 'react';
import { Search, Users, Hash, Crown, Shield, User, Eye, Settings, ChevronDown, ChevronUp, Filter, Download, Plus, Edit, Trash2, ArrowUpDown, ChevronLeft, ChevronRight, TrendingUp, Activity, Zap, Bell } from 'lucide-react';

const WorkspaceAdminPanel = () => {
  const [activeTab, setActiveTab] = useState('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedWorkspace, setSelectedWorkspace] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  // Enhanced mock data with more users and realistic data
  const workspaces = [
    { id: 'ws1', name: 'Engineering', description: 'Development and technical teams', memberCount: 89, channelCount: 23, createdAt: '2023-01-15', owner: 'john.doe@company.com', status: 'active' },
    { id: 'ws2', name: 'Marketing', description: 'Marketing and brand management', memberCount: 45, channelCount: 15, createdAt: '2023-02-01', owner: 'sarah.wilson@company.com', status: 'active' },
    { id: 'ws3', name: 'Sales', description: 'Sales and customer relations', memberCount: 67, channelCount: 18, createdAt: '2023-01-20', owner: 'mike.brown@company.com', status: 'active' },
    { id: 'ws4', name: 'HR & Operations', description: 'Human resources and operations', memberCount: 23, channelCount: 8, createdAt: '2023-03-10', owner: 'emily.davis@company.com', status: 'active' },
    { id: 'ws5', name: 'Product', description: 'Product management and design', memberCount: 34, channelCount: 12, createdAt: '2023-02-15', owner: 'alex.johnson@company.com', status: 'active' },
    { id: 'ws6', name: 'Finance', description: 'Financial planning and accounting', memberCount: 19, channelCount: 6, createdAt: '2023-04-01', owner: 'lisa.garcia@company.com', status: 'active' }
  ];

  // Expanded user data
  const users = [
    { id: 'u1', name: 'John Doe', email: 'john.doe@company.com', avatar: 'JD', status: 'online', department: 'Engineering', joinDate: '2023-01-15', lastActive: '2024-05-25', totalWorkspaces: 3 },
    { id: 'u2', name: 'Sarah Wilson', email: 'sarah.wilson@company.com', avatar: 'SW', status: 'away', department: 'Marketing', joinDate: '2023-02-01', lastActive: '2024-05-25', totalWorkspaces: 2 },
    { id: 'u3', name: 'Mike Brown', email: 'mike.brown@company.com', avatar: 'MB', status: 'offline', department: 'Sales', joinDate: '2023-01-20', lastActive: '2024-05-24', totalWorkspaces: 2 },
    { id: 'u4', name: 'Emily Davis', email: 'emily.davis@company.com', avatar: 'ED', status: 'online', department: 'HR', joinDate: '2023-01-16', lastActive: '2024-05-25', totalWorkspaces: 4 },
    { id: 'u5', name: 'Alex Johnson', email: 'alex.johnson@company.com', avatar: 'AJ', status: 'online', department: 'Product', joinDate: '2023-01-20', lastActive: '2024-05-25', totalWorkspaces: 3 },
    { id: 'u6', name: 'Lisa Garcia', email: 'lisa.garcia@company.com', avatar: 'LG', status: 'away', department: 'Finance', joinDate: '2023-01-25', lastActive: '2024-05-25', totalWorkspaces: 2 },
    { id: 'u7', name: 'David Chen', email: 'david.chen@company.com', avatar: 'DC', status: 'online', department: 'Engineering', joinDate: '2023-02-10', lastActive: '2024-05-25', totalWorkspaces: 2 },
    { id: 'u8', name: 'Rachel Green', email: 'rachel.green@company.com', avatar: 'RG', status: 'offline', department: 'Marketing', joinDate: '2023-02-15', lastActive: '2024-05-23', totalWorkspaces: 2 },
    { id: 'u9', name: 'Tom Anderson', email: 'tom.anderson@company.com', avatar: 'TA', status: 'online', department: 'Sales', joinDate: '2023-03-01', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u10', name: 'Anna Martinez', email: 'anna.martinez@company.com', avatar: 'AM', status: 'away', department: 'Product', joinDate: '2023-03-05', lastActive: '2024-05-25', totalWorkspaces: 2 },
    { id: 'u11', name: 'Chris Taylor', email: 'chris.taylor@company.com', avatar: 'CT', status: 'online', department: 'Engineering', joinDate: '2023-03-10', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u12', name: 'Jessica Wu', email: 'jessica.wu@company.com', avatar: 'JW', status: 'online', department: 'Finance', joinDate: '2023-03-15', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u13', name: 'Robert Kim', email: 'robert.kim@company.com', avatar: 'RK', status: 'offline', department: 'HR', joinDate: '2023-04-01', lastActive: '2024-05-24', totalWorkspaces: 1 },
    { id: 'u14', name: 'Maria Rodriguez', email: 'maria.rodriguez@company.com', avatar: 'MR', status: 'online', department: 'Sales', joinDate: '2023-04-05', lastActive: '2024-05-25', totalWorkspaces: 2 },
    { id: 'u15', name: 'Kevin Park', email: 'kevin.park@company.com', avatar: 'KP', status: 'away', department: 'Engineering', joinDate: '2023-04-10', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u16', name: 'Sophie Turner', email: 'sophie.turner@company.com', avatar: 'ST', status: 'online', department: 'Marketing', joinDate: '2023-04-15', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u17', name: 'James Wilson', email: 'james.wilson@company.com', avatar: 'JW', status: 'online', department: 'Product', joinDate: '2023-05-01', lastActive: '2024-05-25', totalWorkspaces: 1 },
    { id: 'u18', name: 'Amanda Lee', email: 'amanda.lee@company.com', avatar: 'AL', status: 'offline', department: 'Finance', joinDate: '2023-05-05', lastActive: '2024-05-23', totalWorkspaces: 1 }
  ];

  const channels = [
    // Engineering workspace channels
    { id: 'ch1', workspaceId: 'ws1', name: 'general', description: 'General engineering discussions', memberCount: 89, isPrivate: false, createdAt: '2023-01-15', createdBy: 'john.doe@company.com' },
    { id: 'ch2', workspaceId: 'ws1', name: 'frontend', description: 'Frontend development team', memberCount: 25, isPrivate: false, createdAt: '2023-01-16', createdBy: 'john.doe@company.com' },
    { id: 'ch3', workspaceId: 'ws1', name: 'backend', description: 'Backend development team', memberCount: 30, isPrivate: false, createdAt: '2023-01-16', createdBy: 'john.doe@company.com' },
    { id: 'ch4', workspaceId: 'ws1', name: 'devops', description: 'DevOps and infrastructure', memberCount: 15, isPrivate: true, createdAt: '2023-01-17', createdBy: 'john.doe@company.com' },
    { id: 'ch5', workspaceId: 'ws1', name: 'mobile', description: 'Mobile app development', memberCount: 20, isPrivate: false, createdAt: '2023-02-01', createdBy: 'david.chen@company.com' },
    
    // Marketing workspace channels
    { id: 'ch6', workspaceId: 'ws2', name: 'general', description: 'General marketing discussions', memberCount: 45, isPrivate: false, createdAt: '2023-02-01', createdBy: 'sarah.wilson@company.com' },
    { id: 'ch7', workspaceId: 'ws2', name: 'campaigns', description: 'Marketing campaigns', memberCount: 25, isPrivate: false, createdAt: '2023-02-02', createdBy: 'sarah.wilson@company.com' },
    { id: 'ch8', workspaceId: 'ws2', name: 'social-media', description: 'Social media management', memberCount: 18, isPrivate: false, createdAt: '2023-02-03', createdBy: 'rachel.green@company.com' },
    { id: 'ch9', workspaceId: 'ws2', name: 'analytics', description: 'Marketing analytics and insights', memberCount: 15, isPrivate: true, createdAt: '2023-02-05', createdBy: 'sarah.wilson@company.com' },
    
    // Sales workspace channels
    { id: 'ch10', workspaceId: 'ws3', name: 'general', description: 'General sales discussions', memberCount: 67, isPrivate: false, createdAt: '2023-01-20', createdBy: 'mike.brown@company.com' },
    { id: 'ch11', workspaceId: 'ws3', name: 'leads', description: 'Lead generation and management', memberCount: 35, isPrivate: false, createdAt: '2023-01-21', createdBy: 'mike.brown@company.com' },
    { id: 'ch12', workspaceId: 'ws3', name: 'deals', description: 'Deal discussions and updates', memberCount: 30, isPrivate: true, createdAt: '2023-01-22', createdBy: 'tom.anderson@company.com' }
  ];

  const workspaceMembers = [
    // Engineering workspace
    { workspaceId: 'ws1', userId: 'u1', role: 'owner', joinedAt: '2023-01-15', lastActive: '2024-05-25' },
    { workspaceId: 'ws1', userId: 'u4', role: 'admin', joinedAt: '2023-01-16', lastActive: '2024-05-25' },
    { workspaceId: 'ws1', userId: 'u5', role: 'admin', joinedAt: '2023-01-20', lastActive: '2024-05-25' },
    { workspaceId: 'ws1', userId: 'u7', role: 'member', joinedAt: '2023-02-10', lastActive: '2024-05-25' },
    { workspaceId: 'ws1', userId: 'u11', role: 'member', joinedAt: '2023-03-10', lastActive: '2024-05-25' },
    { workspaceId: 'ws1', userId: 'u15', role: 'member', joinedAt: '2023-04-10', lastActive: '2024-05-25' },
    
    // Marketing workspace
    { workspaceId: 'ws2', userId: 'u2', role: 'owner', joinedAt: '2023-02-01', lastActive: '2024-05-25' },
    { workspaceId: 'ws2', userId: 'u8', role: 'admin', joinedAt: '2023-02-15', lastActive: '2024-05-23' },
    { workspaceId: 'ws2', userId: 'u16', role: 'member', joinedAt: '2023-04-15', lastActive: '2024-05-25' },
    
    // Sales workspace
    { workspaceId: 'ws3', userId: 'u3', role: 'owner', joinedAt: '2023-01-20', lastActive: '2024-05-24' },
    { workspaceId: 'ws3', userId: 'u9', role: 'admin', joinedAt: '2023-03-01', lastActive: '2024-05-25' },
    { workspaceId: 'ws3', userId: 'u14', role: 'member', joinedAt: '2023-04-05', lastActive: '2024-05-25' },
    
    // Product workspace
    { workspaceId: 'ws5', userId: 'u5', role: 'owner', joinedAt: '2023-02-15', lastActive: '2024-05-25' },
    { workspaceId: 'ws5', userId: 'u10', role: 'admin', joinedAt: '2023-03-05', lastActive: '2024-05-25' },
    { workspaceId: 'ws5', userId: 'u17', role: 'member', joinedAt: '2023-05-01', lastActive: '2024-05-25' }
  ];

  const getRoleIcon = (role) => {
    switch (role) {
      case 'owner': return <Crown className="w-4 h-4 text-amber-500" />;
      case 'admin': return <Shield className="w-4 h-4 text-blue-500" />;
      default: return <User className="w-4 h-4 text-slate-500" />;
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'owner': return 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 border-amber-200';
      case 'admin': return 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-200';
      default: return 'bg-gradient-to-r from-slate-50 to-gray-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-emerald-500 ring-emerald-200';
      case 'away': return 'bg-amber-500 ring-amber-200';
      default: return 'bg-slate-400 ring-slate-200';
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const getUserWorkspaceRoles = (userId) => {
    return workspaceMembers
      .filter(wm => wm.userId === userId)
      .map(wm => ({
        ...wm,
        workspace: workspaces.find(ws => ws.id === wm.workspaceId)
      }));
  };

  // Enhanced filtering and sorting logic
  const filteredAndSortedData = useMemo(() => {
    let data = [];
    
    if (activeTab === 'users') {
      data = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             user.department.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus;
        
        let matchesWorkspace = selectedWorkspace === 'all';
        if (selectedWorkspace !== 'all') {
          const userWorkspaces = getUserWorkspaceRoles(user.id);
          matchesWorkspace = userWorkspaces.some(uw => uw.workspaceId === selectedWorkspace);
        }
        
        let matchesRole = selectedRole === 'all';
        if (selectedRole !== 'all') {
          const userWorkspaces = getUserWorkspaceRoles(user.id);
          matchesRole = userWorkspaces.some(uw => uw.role === selectedRole);
        }
        
        return matchesSearch && matchesStatus && matchesWorkspace && matchesRole;
      });
    } else if (activeTab === 'workspaces') {
      data = workspaces.filter(workspace => {
        const matchesSearch = workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             workspace.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             workspace.owner.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
      });
    } else if (activeTab === 'channels') {
      data = channels.filter(channel => {
        const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             channel.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesWorkspace = selectedWorkspace === 'all' || channel.workspaceId === selectedWorkspace;
        return matchesSearch && matchesWorkspace;
      });
    }

    // Sort data
    data.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return data;
  }, [activeTab, searchTerm, selectedWorkspace, selectedRole, selectedStatus, sortField, sortDirection]);

  // Pagination logic
  const totalItems = filteredAndSortedData.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentData = filteredAndSortedData.slice(startIndex, endIndex);

  const SortHeader = ({ field, children }) => (
    <th 
      className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-50 select-none transition-all duration-200 group"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center space-x-2">
        <span className="group-hover:text-slate-800 transition-colors duration-200">{children}</span>
        <ArrowUpDown className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors duration-200" />
        {sortField === field && (
          <div className="flex items-center">
            {sortDirection === 'asc' ? 
              <ChevronUp className="w-4 h-4 text-indigo-500" /> : 
              <ChevronDown className="w-4 h-4 text-indigo-500" />
            }
          </div>
        )}
      </div>
    </th>
  );

  const Pagination = () => (
    <div className="bg-white px-6 py-4 flex items-center justify-between border-t border-slate-200">
      <div className="flex-1 flex justify-between sm:hidden">
        <button
          onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="relative inline-flex items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          Previous
        </button>
        <button
          onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="ml-3 relative inline-flex items-center px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
        >
          Next
        </button>
      </div>
      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-600">
            Showing <span className="font-semibold text-slate-900">{startIndex + 1}</span> to{' '}
            <span className="font-semibold text-slate-900">{Math.min(endIndex, totalItems)}</span> of{' '}
            <span className="font-semibold text-slate-900">{totalItems}</span> results
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200"
          >
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
          <nav className="relative z-0 inline-flex rounded-lg shadow-sm -space-x-px">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-3 py-2 rounded-l-lg border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            
            {/* Page numbers */}
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium transition-all duration-200 ${
                    currentPage === pageNum
                      ? 'z-10 bg-gradient-to-r from-indigo-500 to-purple-600 border-indigo-500 text-white shadow-lg'
                      : 'bg-white border-slate-300 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="relative inline-flex items-center px-3 py-2 rounded-r-lg border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      {/* Advanced Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 backdrop-blur-sm">
        <div className="px-8 py-6 border-b border-slate-200/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Users Management</h3>
              <p className="text-sm text-slate-600 mt-1">Manage and monitor user accounts across all workspaces</p>
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                showFilters 
                  ? 'bg-indigo-100 text-indigo-700 border border-indigo-200' 
                  : 'border border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
              {showFilters && <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>}
            </button>
          </div>
          
          {showFilters && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 p-6 bg-gradient-to-r from-slate-50 to-blue-50 rounded-lg border border-slate-200/60">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Workspace</label>
                <select 
                  value={selectedWorkspace}
                  onChange={(e) => {
                    setSelectedWorkspace(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all duration-200"
                >
                  <option value="all">All Workspaces</option>
                  {workspaces.map(ws => (
                    <option key={ws.id} value={ws.id}>{ws.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Role</label>
                <select 
                  value={selectedRole}
                  onChange={(e) => {
                    setSelectedRole(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all duration-200"
                >
                  <option value="all">All Roles</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                  <option value="member">Member</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Status</label>
                <select 
                  value={selectedStatus}
                  onChange={(e) => {
                    setSelectedStatus(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all duration-200"
                >
                  <option value="all">All Status</option>
                  <option value="online">Online</option>
                  <option value="away">Away</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSelectedWorkspace('all');
                    setSelectedRole('all');
                    setSelectedStatus('all');
                    setSearchTerm('');
                    setCurrentPage(1);
                  }}
                  className="w-full px-4 py-3 bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 rounded-lg hover:from-slate-200 hover:to-slate-300 font-medium transition-all duration-200"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/60">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <SortHeader field="name">User</SortHeader>
                <SortHeader field="department">Department</SortHeader>
                <SortHeader field="status">Status</SortHeader>
                <SortHeader field="joinDate">Join Date</SortHeader>
                <SortHeader field="lastActive">Last Active</SortHeader>
                <SortHeader field="totalWorkspaces">Workspaces</SortHeader>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Roles</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200/60">
              {currentData.map((user, index) => {
                const userRoles = getUserWorkspaceRoles(user.id);
                return (
                  <tr key={user.id} className="hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-200 group">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="relative">
                          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-sm font-bold text-white shadow-lg">
                            {user.avatar}
                          </div>
                          <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(user.status)} ring-2 ring-opacity-60`}></div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-slate-900">{user.name}</div>
                          <div className="text-sm text-slate-600">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-slate-100 to-slate-200 text-slate-800 rounded-full">
                        {user.department}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        user.status === 'online' ? 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800' :
                        user.status === 'away' ? 'bg-gradient-to-r from-amber-100 to-yellow-100 text-amber-800' :
                        'bg-gradient-to-r from-slate-100 to-gray-100 text-slate-800'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{user.joinDate}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{user.lastActive}</td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-bold text-slate-900">{user.totalWorkspaces}</span>
                        <div className="ml-2 w-16 bg-slate-200 rounded-full h-2">
                          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full" style={{width: `${Math.min(100, (user.totalWorkspaces / 5) * 100)}%`}}></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-wrap gap-2">
                        {userRoles.slice(0, 2).map(role => (
                          <div key={role.workspaceId} className={`flex items-center space-x-1 px-3 py-1 text-xs rounded-lg border shadow-sm ${getRoleColor(role.role)}`}>
                            {getRoleIcon(role.role)}
                            <span className="font-medium">{role.workspace.name}</span>
                          </div>
                        ))}
                        {userRoles.length > 2 && (
                          <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full font-medium">+{userRoles.length - 2} more</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <Pagination />
      </div>
    </div>
  );

  const renderWorkspaces = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 backdrop-blur-sm">
        <div className="px-8 py-6 border-b border-slate-200/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Workspaces Management</h3>
              <p className="text-sm text-slate-600 mt-1">Create and manage team workspaces</p>
            </div>
            <div className="flex space-x-3">
              <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
                <Plus className="w-4 h-4" />
                <span>Add Workspace</span>
              </button>
              <button className="flex items-center space-x-2 px-6 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 font-medium transition-all duration-200">
                <Download className="w-4 h-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/60">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <SortHeader field="name">Workspace</SortHeader>
                <SortHeader field="owner">Owner</SortHeader>
                <SortHeader field="memberCount">Members</SortHeader>
                <SortHeader field="channelCount">Channels</SortHeader>
                <SortHeader field="createdAt">Created</SortHeader>
                <SortHeader field="status">Status</SortHeader>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200/60">
              {currentData.map(workspace => (
                <tr key={workspace.id} className="hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-200 group">
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                        <Settings className="w-6 h-6 text-white" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-semibold text-slate-900">{workspace.name}</div>
                        <div className="text-sm text-slate-600">{workspace.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{workspace.owner}</td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-bold text-slate-900">{workspace.memberCount}</span>
                      <div className="ml-3 flex items-center">
                        <Users className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className="text-sm font-bold text-slate-900">{workspace.channelCount}</span>
                      <div className="ml-3 flex items-center">
                        <Hash className="w-4 h-4 text-slate-400" />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{workspace.createdAt}</td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <span className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800 rounded-full">
                      {workspace.status}
                    </span>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <button className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all duration-200">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <Pagination />
      </div>
    </div>
  );

  const renderChannels = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200/60 backdrop-blur-sm">
        <div className="px-8 py-6 border-b border-slate-200/60">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Channels Management</h3>
              <p className="text-sm text-slate-600 mt-1">Organize team communications with channels</p>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={selectedWorkspace}
                onChange={(e) => {
                  setSelectedWorkspace(e.target.value);
                  setCurrentPage(1);
                }}
                className="p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white transition-all duration-200"
              >
                <option value="all">All Workspaces</option>
                {workspaces.map(ws => (
                  <option key={ws.id} value={ws.id}>{ws.name}</option>
                ))}
              </select>
              <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 font-medium transition-all duration-200 shadow-lg hover:shadow-xl">
                <Plus className="w-4 h-4" />
                <span>Add Channel</span>
              </button>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/60">
            <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
              <tr>
                <SortHeader field="name">Channel</SortHeader>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Workspace</th>
                <SortHeader field="memberCount">Members</SortHeader>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Privacy</th>
                <SortHeader field="createdAt">Created</SortHeader>
                <SortHeader field="createdBy">Created By</SortHeader>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200/60">
              {currentData.map(channel => {
                const workspace = workspaces.find(ws => ws.id === channel.workspaceId);
                return (
                  <tr key={channel.id} className="hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-200 group">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg">
                          <Hash className="w-5 h-5 text-white" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-semibold text-slate-900">#{channel.name}</div>
                          <div className="text-sm text-slate-600">{channel.description}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 rounded-full">
                        {workspace?.name}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-bold text-slate-900">{channel.memberCount}</span>
                        <div className="ml-3 flex items-center">
                          <Users className="w-4 h-4 text-slate-400" />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        channel.isPrivate 
                          ? 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800' 
                          : 'bg-gradient-to-r from-emerald-100 to-green-100 text-emerald-800'
                      }`}>
                        {channel.isPrivate ? 'Private' : 'Public'}
                      </span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{channel.createdAt}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-900 font-medium">{channel.createdBy}</td>
                    <td className="px-6 py-5 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <button className="p-2 text-blue-600 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all duration-200">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-all duration-200">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-all duration-200">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        
        <Pagination />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Enhanced Header */}
      <div className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-8">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                <Activity className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                  Slack Admin Dashboard
                </h1>
                <p className="text-slate-600 font-medium">Comprehensive workspace and user management</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search users, workspaces, channels..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-12 pr-4 py-3 w-96 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white/90 backdrop-blur-sm transition-all duration-200 shadow-sm"
                />
              </div>
              <button className="p-3 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all duration-200">
                <Bell className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 p-6 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="ml-6">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Total Users</p>
                <p className="text-3xl font-bold text-slate-900">{users.length}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <p className="text-sm text-emerald-600 font-semibold ml-1">+12% from last month</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 p-6 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center">
              <div className="p-4 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div className="ml-6">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Workspaces</p>
                <p className="text-3xl font-bold text-slate-900">{workspaces.length}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <p className="text-sm text-emerald-600 font-semibold ml-1">+2 new this month</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 p-6 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center">
              <div className="p-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Hash className="w-6 h-6 text-white" />
              </div>
              <div className="ml-6">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Channels</p>
                <p className="text-3xl font-bold text-slate-900">{channels.length}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <p className="text-sm text-emerald-600 font-semibold ml-1">+8 new this week</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/60 p-6 hover:shadow-xl transition-all duration-300 group">
            <div className="flex items-center">
              <div className="p-4 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="ml-6">
                <p className="text-sm font-semibold text-slate-600 uppercase tracking-wider">Online Users</p>
                <p className="text-3xl font-bold text-slate-900">{users.filter(u => u.status === 'online').length}</p>
                <div className="flex items-center mt-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <p className="text-sm text-slate-600 font-semibold ml-2">Currently active</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200/60">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'users', name: 'Users', icon: Users, count: users.length, color: 'from-blue-500 to-indigo-600' },
              { id: 'workspaces', name: 'Workspaces', icon: Settings, count: workspaces.length, color: 'from-emerald-500 to-green-600' },
              { id: 'channels', name: 'Channels', icon: Hash, count: channels.length, color: 'from-purple-500 to-pink-600' }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setCurrentPage(1);
                  }}
                  className={`${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50/50'
                  } whitespace-nowrap py-4 px-6 border-b-2 font-semibold text-sm flex items-center space-x-3 rounded-t-lg transition-all duration-200`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                  <span className={`${
                    activeTab === tab.id 
                      ? 'bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 shadow-sm' 
                      : 'bg-slate-100 text-slate-600'
                  } py-1 px-3 rounded-full text-xs font-bold transition-all duration-200`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'workspaces' && renderWorkspaces()}
        {activeTab === 'channels' && renderChannels()}
      </div>
    </div>
  );
};

export default WorkspaceAdminPanel;