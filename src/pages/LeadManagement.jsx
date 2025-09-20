import React, { useState, useEffect } from 'react';
import { 
  FiUsers, FiPhone, FiMail, FiMessageSquare, FiLinkedin, 
  FiCalendar, FiTrendingUp, FiEdit, FiPlus, FiFilter,
  FiSearch, FiRefreshCw, FiBarChart, FiTarget, FiClock,
  FiCheckCircle, FiXCircle, FiAlertCircle, FiStar, FiDollarSign, FiTrash,
  FiMapPin, FiGlobe
} from 'react-icons/fi';

const LeadManagement = ({ isDarkMode }) => {
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [interestFilter, setInterestFilter] = useState('');
  const [assignedToFilter, setAssignedToFilter] = useState('');
  const [availableAssignees, setAvailableAssignees] = useState([]);
  const [showStats, setShowStats] = useState(false);
  const [stats, setStats] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [followUpLeads, setFollowUpLeads] = useState([]);
  
  const itemsPerPage = 50;
  
  // Status options
  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'interested', label: 'Interested' },
    { value: 'not_interested', label: 'Not Interested' },
    { value: 'follow_up', label: 'Follow Up' },
    { value: 'converted', label: 'Converted' },
    { value: 'closed', label: 'Closed' }
  ];
  
  const interestOptions = [
    { value: '', label: 'All Interest Levels' },
    { value: 'very_high', label: 'Very High' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
    { value: 'very_low', label: 'Very Low' },
    { value: 'not_assessed', label: 'Not Assessed' }
  ];
  
  // Fetch leads
  const fetchLeads = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm,
        status: statusFilter,
        interestLevel: interestFilter,
        assignedTo: assignedToFilter
      });
      
      const response = await fetch(`/api/leads?${params}`);
      
      if (response.ok) {
        const data = await response.json();
        setLeads(data.leads || []);
        setTotalPages(data.totalPages || 1);
      } else {
        console.error('Failed to fetch leads');
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/leads/stats/overview');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };
  
  // Fetch follow-up leads
  const fetchFollowUpLeads = async () => {
    try {
      console.log('Fetching follow-up leads...');
      const response = await fetch('/api/leads/follow-up/pending');
      console.log('Follow-up response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Follow-up data received:', data);
        // The API returns { data: [...], count: number }
        setFollowUpLeads(data.data || []);
        console.log('Follow-up leads set:', data.data?.length || 0);
      } else {
        console.error('Failed to fetch follow-up leads:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching follow-up leads:', error);
    }
  };

  // Fetch available assignees
  const fetchAvailableAssignees = async () => {
    try {
      const response = await fetch('/api/leads?page=1&limit=1000');
      if (response.ok) {
        const data = await response.json();
        const assignees = [...new Set(data.leads.map(lead => lead.assignedTo).filter(Boolean))];
        setAvailableAssignees(assignees);
      }
    } catch (error) {
      console.error('Error fetching assignees:', error);
    }
  };
  
  useEffect(() => {
    fetchLeads();
  }, [currentPage, searchTerm, statusFilter, interestFilter, assignedToFilter]);
  
  useEffect(() => {
    fetchStats();
    fetchFollowUpLeads();
    fetchAvailableAssignees();
  }, []);
  
  // Listen for leads updated event
  useEffect(() => {
    const handleLeadsUpdated = () => {
      handleRefresh();
    };
    
    window.addEventListener('leadsUpdated', handleLeadsUpdated);
    
    return () => {
      window.removeEventListener('leadsUpdated', handleLeadsUpdated);
    };
  }, []);
  
  // Handle search
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };
  
  // Manual refresh function
  const handleRefresh = () => {
    fetchLeads();
    fetchStats();
    fetchFollowUpLeads();
    fetchAvailableAssignees();
  };
  
  // Add activity
  const addActivity = async (leadId, activityData) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/activity`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(activityData),
      });
      
      if (response.ok) {
        fetchLeads();
        fetchStats();
        setShowActivityModal(false);
        setSelectedLead(null);
      }
    } catch (error) {
      console.error('Error adding activity:', error);
    }
  };
  
  // Schedule follow-up
  const scheduleFollowUp = async (leadId, followUpData) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/follow-up`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(followUpData),
      });
      
      if (response.ok) {
        fetchLeads();
        fetchFollowUpLeads();
        setShowFollowUpModal(false);
        setSelectedLead(null);
      }
    } catch (error) {
      console.error('Error scheduling follow-up:', error);
    }
  };
  
  // Update lead
  const updateLead = async (leadId, updateData) => {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });
      
      if (response.ok) {
        fetchLeads();
        setShowViewModal(false);
        setSelectedLead(null);
      }
    } catch (error) {
      console.error('Error updating lead:', error);
    }
  };
  
  // Update lead status
  const updateLeadStatus = async (leadId, status, interestLevel) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, interestLevel }),
      });
      
      if (response.ok) {
        fetchLeads();
        fetchStats();
      }
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };
  
  // Mark lead as converted
  const markAsConverted = async (leadId, conversionData = {}) => {
    try {
      const response = await fetch(`/api/leads/${leadId}/convert`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          conversionValue: conversionData.value || 0,
          conversionType: conversionData.type || 'sale',
          conversionNotes: conversionData.notes || 'Marked as converted from Lead Management'
        })
      });
      
      if (response.ok) {
        fetchLeads();
        fetchStats();
        alert('Lead marked as converted successfully!');
      } else {
        alert('Failed to mark lead as converted');
      }
    } catch (error) {
      console.error('Error marking lead as converted:', error);
      alert('Error marking lead as converted');
    }
  };
  
  // Delete lead
  const deleteLead = async (leadId) => {
    try {
      const response = await fetch(`/api/leads/${leadId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        fetchLeads();
        fetchStats();
        // Dispatch event to update dashboard
        window.dispatchEvent(new CustomEvent('scraperDataUpdated'));
        alert('Lead deleted successfully!');
      } else {
        alert('Failed to delete lead');
      }
    } catch (error) {
      console.error('Error deleting lead:', error);
      alert('Error deleting lead');
    }
  };
  
  // Get status color
  const getStatusColor = (status) => {
    const colors = {
      'new': 'bg-blue-100 text-blue-800',
      'contacted': 'bg-yellow-100 text-yellow-800',
      'interested': 'bg-green-100 text-green-800',
      'not_interested': 'bg-red-100 text-red-800',
      'follow_up': 'bg-purple-100 text-purple-800',
      'converted': 'bg-emerald-100 text-emerald-800',
      'closed': 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };
  
  // Get interest level color
  const getInterestColor = (level) => {
    const colors = {
      'very_high': 'text-green-600',
      'high': 'text-green-500',
      'medium': 'text-yellow-500',
      'low': 'text-orange-500',
      'very_low': 'text-red-500',
      'not_assessed': 'text-gray-500'
    };
    return colors[level] || 'text-gray-500';
  };
  
  return (
    <div className={`min-h-screen p-6 ${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <FiUsers className={`h-8 w-8 mr-3 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
              <h1 className="text-3xl font-bold">Lead Management</h1>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowStats(!showStats)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <FiBarChart className="inline mr-2 h-4 w-4" />
                {showStats ? 'Hide Stats' : 'Show Stats'}
              </button>
              <button
                onClick={fetchLeads}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                <FiRefreshCw className={`inline mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
          <p className={`text-lg ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Track sales activities, manage follow-ups, and monitor lead conversion
          </p>
        </div>
        
        {/* Statistics */}
        {showStats && stats && (
          <div className={`rounded-lg shadow-lg p-6 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <h2 className="text-xl font-semibold mb-4">Sales Statistics</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-blue-600'}`}>Total Leads</p>
                    <p className="text-2xl font-bold">{stats.overview.totalLeads}</p>
                  </div>
                  <FiUsers className={`h-8 w-8 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
                </div>
              </div>
              
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-green-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-green-600'}`}>Total Calls</p>
                    <p className="text-2xl font-bold">{stats.overview.totalCalls}</p>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-green-500'}`}>
                      {stats.overview.callConnectionRate || 0}% connected
                    </p>
                  </div>
                  <FiPhone className={`h-8 w-8 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
                </div>
              </div>
              
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-purple-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-purple-600'}`}>Response Rate</p>
                    <p className="text-2xl font-bold">{stats.overview.overallResponseRate || 0}%</p>
                  </div>
                  <FiMail className={`h-8 w-8 ${isDarkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                </div>
              </div>
              
              <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-emerald-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-emerald-600'}`}>Conversions</p>
                    <p className="text-2xl font-bold">{stats.overview.conversions}</p>
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-emerald-500'}`}>
                      {stats.overview.conversionRate || 0}% rate
                    </p>
                  </div>
                  <FiTarget className={`h-8 w-8 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`} />
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Follow-up Alerts */}
        {followUpLeads.length > 0 && (
          <div className={`rounded-lg shadow-lg p-4 mb-6 border-l-4 border-orange-500 ${isDarkMode ? 'bg-gray-800' : 'bg-orange-50'}`}>
            <div className="flex items-center mb-2">
              <FiClock className="h-5 w-5 text-orange-500 mr-2" />
              <h3 className="font-semibold text-orange-700">Pending Follow-ups ({followUpLeads.length})</h3>
            </div>
            <div className="space-y-2">
              {followUpLeads.slice(0, 3).map(lead => (
                <div key={lead._id} className="flex items-center justify-between">
                  <span className="text-sm">{lead.contactName || lead.title}</span>
                  <span className="text-xs text-orange-600">
                    {new Date(lead.followUp.nextFollowUpDate).toLocaleDateString()}
                  </span>
                </div>
              ))}
              {followUpLeads.length > 3 && (
                <p className="text-xs text-orange-600">+{followUpLeads.length - 3} more...</p>
              )}
            </div>
          </div>
        )}
        
        {/* Filters */}
        <div className={`rounded-lg shadow-lg p-6 mb-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={handleSearch}
                className={`w-full pl-10 pr-4 py-2 rounded-lg border transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
              />
            </div>
            
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            
            {/* Interest Filter */}
            <select
              value={interestFilter}
              onChange={(e) => setInterestFilter(e.target.value)}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
            >
              {interestOptions.map(option => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            
            {/* Assigned To Filter */}
            <select
              value={assignedToFilter}
              onChange={(e) => {
                const value = e.target.value;
                if (value === 'me') {
                  // For now, we'll use 'Zahoor' as the current user
                  // In a real app, this would come from authentication context
                  setAssignedToFilter('Zahoor');
                } else {
                  setAssignedToFilter(value);
                }
              }}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                  : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
              } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
            >
              <option value="">All Assigned</option>
              <option value="me">Assigned to Me</option>
              {availableAssignees.map(assignee => (
                <option key={assignee} value={assignee}>{assignee}</option>
              ))}
            </select>
          </div>
          

        </div>
        
        {/* Leads Table */}
        <div className={`rounded-lg shadow-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <FiRefreshCw className="animate-spin h-8 w-8 mr-3" />
              <span>Loading leads...</span>
            </div>
          ) : leads.length === 0 ? (
            <div className="text-center py-12">
              <FiUsers className={`h-16 w-16 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} />
              <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                No leads found
              </h3>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Convert scraper data to leads to get started
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Lead Info
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Interest
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Assigned To
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Activities
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Follow-up
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Score
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {leads.map((lead) => (
                      <tr key={lead._id} className={`hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium">{lead.title}</div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {lead.company ? (
                                <div className="text-blue-600">
                                  {lead.address || lead.location || 'Location not available'}
                                </div>
                              ) : (
                                <div>{lead.source || 'Unknown Source'}</div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <div className="text-sm font-medium">{lead.contactName || 'N/A'}</div>
                            <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              {lead.email && (
                                <div className="flex items-center">
                                  <FiMail className="h-3 w-3 mr-1" />
                                  {lead.email}
                                </div>
                              )}
                              {lead.phone && (
                                <div className="flex items-center mt-1">
                                  <FiPhone className="h-3 w-3 mr-1" />
                                  {lead.phone}
                                </div>
                              )}
                              {lead.url && (
                                <div className="flex items-center mt-1">
                                  <FiLinkedin className="h-3 w-3 mr-1" />
                                  <a 
                                    href={lead.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 truncate max-w-32"
                                  >
                                    {lead.url.replace(/^https?:\/\//, '')}
                                  </a>
                                </div>
                              )}
                              {lead.website && lead.website !== lead.url && (
                                <div className="flex items-center mt-1">
                                  <FiGlobe className="h-3 w-3 mr-1" />
                                  <a 
                                    href={lead.website} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 truncate max-w-32"
                                  >
                                    {lead.website.replace(/^https?:\/\//, '')}
                                  </a>
                                </div>
                              )}
                              {!lead.email && !lead.phone && !lead.url && !lead.website && 'No contact info'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(lead.status)}`}>
                            {lead.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className={`flex items-center ${getInterestColor(lead.interestLevel)}`}>
                            <FiStar className="h-4 w-4 mr-1" />
                            <span className="text-sm">
                              {lead.interestLevel.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium">
                            {lead.assignedTo || 'Unassigned'}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2 text-sm">
                            <span className="flex items-center">
                              <FiPhone className="h-3 w-3 mr-1" />
                              {lead.callStats.totalCalls}
                            </span>
                            <span className="flex items-center">
                              <FiMail className="h-3 w-3 mr-1" />
                              {lead.responseTracking.emailsSent}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm">
                            {lead.followUp?.isRequired ? (
                              <div className="flex items-center space-x-2">
                                <FiClock className="h-3 w-3 text-orange-500" />
                                <div>
                                  <div className="text-xs font-medium text-orange-600">
                                    {lead.followUp.followUpType?.toUpperCase()}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {new Date(lead.followUp.nextFollowUpDate).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">No follow-up</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              lead.leadScore >= 80 ? 'bg-green-100 text-green-800' :
                              lead.leadScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {lead.leadScore}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedLead(lead);
                                setShowViewModal(true);
                              }}
                              className={`p-1 rounded hover:${isDarkMode ? 'bg-gray-600' : 'bg-gray-100'}`}
                              title="View Details"
                            >
                              <FiEdit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedLead(lead);
                                setShowActivityModal(true);
                              }}
                              className={`p-1 rounded hover:${isDarkMode ? 'bg-gray-600' : 'bg-gray-100'}`}
                              title="Add Activity"
                            >
                              <FiPlus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedLead(lead);
                                setShowFollowUpModal(true);
                              }}
                              className={`p-1 rounded hover:${isDarkMode ? 'bg-gray-600' : 'bg-gray-100'}`}
                              title="Schedule Follow-up"
                            >
                              <FiCalendar className="h-4 w-4" />
                            </button>
                            {!lead.conversion?.isConverted && (
                              <button
                                onClick={() => {
                                  if (window.confirm('Mark this lead as converted?')) {
                                    markAsConverted(lead._id);
                                  }
                                }}
                                className={`p-1 rounded hover:${isDarkMode ? 'bg-gray-600' : 'bg-gray-100'} text-green-600`}
                                title="Mark as Converted"
                              >
                                <FiDollarSign className="h-4 w-4" />
                              </button>
                            )}
                            {lead.conversion?.isConverted && (
                              <span className="p-1 text-green-600" title="Already Converted">
                                <FiCheckCircle className="h-4 w-4" />
                              </span>
                            )}
                            <button
                              onClick={() => {
                                if (window.confirm('Are you sure you want to delete this lead? This action cannot be undone.')) {
                                  deleteLead(lead._id);
                                }
                              }}
                              className={`p-1 rounded hover:${isDarkMode ? 'bg-gray-600' : 'bg-gray-100'} text-red-600`}
                              title="Delete Lead"
                            >
                              <FiTrash className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className={`px-3 py-1 rounded text-sm ${
                        currentPage === 1
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      Previous
                    </button>
                    <span className="text-sm">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className={`px-3 py-1 rounded text-sm ${
                        currentPage === totalPages
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Activity Modal */}
      {showActivityModal && selectedLead && (
        <ActivityModal
          lead={selectedLead}
          isDarkMode={isDarkMode}
          onClose={() => {
            setShowActivityModal(false);
            setSelectedLead(null);
          }}
          onSubmit={addActivity}
        />
      )}
      
      {/* Follow-up Modal */}
      {showFollowUpModal && selectedLead && (
        <FollowUpModal
          lead={selectedLead}
          isDarkMode={isDarkMode}
          onClose={() => {
            setShowFollowUpModal(false);
            setSelectedLead(null);
          }}
          onSubmit={scheduleFollowUp}
        />
      )}
      
      {/* View/Edit Modal */}
      {showViewModal && selectedLead && (
        <ViewModal
          lead={selectedLead}
          isDarkMode={isDarkMode}
          onClose={() => {
            setShowViewModal(false);
            setSelectedLead(null);
          }}
          onUpdate={updateLead}
        />
      )}
    </div>
  );
};

// Activity Modal Component
const ActivityModal = ({ lead, isDarkMode, onClose, onSubmit }) => {
  const [activityType, setActivityType] = useState('call');
  const [outcome, setOutcome] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [nextActionDate, setNextActionDate] = useState('');
  
  const activityTypes = [
    { value: 'call', label: 'Call' },
    { value: 'email', label: 'Email' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'meeting', label: 'Meeting' },
    { value: 'demo', label: 'Demo' },
    { value: 'proposal', label: 'Proposal' }
  ];
  
  const outcomes = {
    call: ['connected', 'no_answer', 'busy', 'voicemail'],
    email: ['email_sent', 'responded', 'not_responded'],
    whatsapp: ['email_sent', 'responded', 'not_responded'],
    linkedin: ['email_sent', 'responded', 'not_responded'],
    meeting: ['meeting_scheduled', 'completed', 'cancelled'],
    demo: ['completed', 'interested', 'not_interested'],
    proposal: ['sent', 'accepted', 'rejected']
  };
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(lead._id, {
      type: activityType,
      outcome,
      duration: duration ? parseInt(duration) : undefined,
      notes,
      nextAction,
      nextActionDate: nextActionDate || undefined
    });
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg p-6 w-full max-w-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h3 className="text-lg font-semibold mb-4">Add Activity - {lead.title}</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Activity Type</label>
            <select
              value={activityType}
              onChange={(e) => {
                setActivityType(e.target.value);
                setOutcome('');
              }}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              required
            >
              {activityTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Outcome</label>
            <select
              value={outcome}
              onChange={(e) => setOutcome(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              required
            >
              <option value="">Select outcome...</option>
              {outcomes[activityType]?.map(out => (
                <option key={out} value={out}>{out.replace('_', ' ').toUpperCase()}</option>
              ))}
            </select>
          </div>
          
          {(activityType === 'call' || activityType === 'meeting') && (
            <div>
              <label className="block text-sm font-medium mb-1">Duration (minutes)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
                min="0"
              />
            </div>
          )}
          
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              rows="3"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Next Action</label>
            <input
              type="text"
              value={nextAction}
              onChange={(e) => setNextAction(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              placeholder="What's the next step?"
            />
          </div>
          
          {nextAction && (
            <div>
              <label className="block text-sm font-medium mb-1">Next Action Date</label>
              <input
                type="datetime-local"
                value={nextActionDate}
                onChange={(e) => setNextActionDate(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              />
            </div>
          )}
          
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Add Activity
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2 px-4 rounded ${
                isDarkMode ? 'bg-gray-600 hover:bg-gray-700' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// View Modal Component
const ViewModal = ({ lead, isDarkMode, onClose, onUpdate }) => {
  const [contactName, setContactName] = useState(lead.contactName || '');
  const [email, setEmail] = useState(lead.email || '');
  const [phone, setPhone] = useState(lead.phone || '');
  const [company, setCompany] = useState(lead.company || '');
  const [status, setStatus] = useState(lead.status || 'new');
  const [interestLevel, setInterestLevel] = useState(lead.interestLevel || 'not_assessed');
   const [assignedTo, setAssignedTo] = useState(lead.assignedTo || '');
   const [notes, setNotes] = useState(lead.notes || '');
  
  const statusOptions = [
    { value: 'new', label: 'New' },
    { value: 'contacted', label: 'Contacted' },
    { value: 'interested', label: 'Interested' },
    { value: 'not_interested', label: 'Not Interested' },
    { value: 'follow_up', label: 'Follow Up' },
    { value: 'converted', label: 'Converted' },
    { value: 'closed', label: 'Closed' }
  ];
  
  const interestOptions = [
    { value: 'very_high', label: 'Very High' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
    { value: 'very_low', label: 'Very Low' },
    { value: 'not_assessed', label: 'Not Assessed' }
  ];
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onUpdate(lead._id, {
       contactName,
       email,
       phone,
       company,
       status,
       interestLevel,
       assignedTo,
       notes
     });
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h3 className="text-lg font-semibold mb-4">Lead Details - {lead.title}</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Contact Name</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`w-full px-3 py-2 rounded border ${
                  isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                }`}
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
            
            <div>
               <label className="block text-sm font-medium mb-1">Interest Level</label>
               <select
                 value={interestLevel}
                 onChange={(e) => setInterestLevel(e.target.value)}
                 className={`w-full px-3 py-2 rounded border ${
                   isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                 }`}
               >
                 {interestOptions.map(option => (
                   <option key={option.value} value={option.value}>{option.label}</option>
                 ))}
               </select>
             </div>
             
             <div>
               <label className="block text-sm font-medium mb-1">Assigned To</label>
               <input
                 type="text"
                 value={assignedTo}
                 onChange={(e) => setAssignedTo(e.target.value)}
                 className={`w-full px-3 py-2 rounded border ${
                   isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                 }`}
                 placeholder="Enter sales person name"
               />
             </div>
           </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              rows="4"
              placeholder="Add notes about this lead..."
            />
          </div>
          
          {/* Lead Statistics */}
          <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <h4 className="font-medium mb-2">Lead Statistics</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Lead Score:</span>
                <div className="font-bold">{lead.leadScore}/100</div>
              </div>
              <div>
                <span className="text-gray-500">Total Calls:</span>
                <div className="font-bold">{lead.callStats?.totalCalls || 0}</div>
              </div>
              <div>
                <span className="text-gray-500">Emails Sent:</span>
                <div className="font-bold">{lead.responseTracking?.emailsSent || 0}</div>
              </div>
              <div>
                <span className="text-gray-500">Created:</span>
                <div className="font-bold">{new Date(lead.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
          </div>
          
          {/* Recent Activities */}
          {lead.activities && lead.activities.length > 0 && (
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <h4 className="font-medium mb-2">Recent Activities</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {lead.activities.slice(0, 5).map((activity, index) => (
                  <div key={`${lead._id}-activity-${index}-${activity.type}`} className="text-sm">
                    <div className="flex justify-between">
                      <span className="font-medium">{activity.type}</span>
                      <span className="text-gray-500">{new Date(activity.date).toLocaleDateString()}</span>
                    </div>
                    {activity.notes && (
                      <div className="text-gray-600 text-xs">{activity.notes}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Update Lead
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2 px-4 rounded ${
                isDarkMode ? 'bg-gray-600 hover:bg-gray-700' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Follow-up Modal Component
const FollowUpModal = ({ lead, isDarkMode, onClose, onSubmit }) => {
  const [followUpDate, setFollowUpDate] = useState('');
  const [followUpType, setFollowUpType] = useState('call');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('medium');
  
  const followUpTypes = [
    { value: 'call', label: 'Call' },
    { value: 'email', label: 'Email' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'meeting', label: 'Meeting' }
  ];
  
  const priorities = [
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' }
  ];
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(lead._id, {
      followUpDate,
      followUpType,
      notes,
      priority
    });
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className={`rounded-lg p-6 w-full max-w-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
        <h3 className="text-lg font-semibold mb-4">Schedule Follow-up - {lead.title}</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Follow-up Date & Time</label>
            <input
              type="datetime-local"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Follow-up Type</label>
            <select
              value={followUpType}
              onChange={(e) => setFollowUpType(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              required
            >
              {followUpTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
            >
              {priorities.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full px-3 py-2 rounded border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
              }`}
              rows="3"
              placeholder="What should be discussed in the follow-up?"
            />
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Schedule Follow-up
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 py-2 px-4 rounded ${
                isDarkMode ? 'bg-gray-600 hover:bg-gray-700' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadManagement;