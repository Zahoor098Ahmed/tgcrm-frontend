import React, { useState, useEffect } from 'react';
import EmployeeDetailsModal from './EmployeeDetailsModal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from 'recharts';

// In a real application, you would fetch this data from your backend APIs.

// Custom Confirmation Modal Component
const ConfirmModal = ({ show, title, message, onConfirm, onCancel, isDarkMode }) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`rounded-lg p-6 shadow-xl max-w-sm w-full transform transition-all duration-300 ease-out ${isDarkMode ? 'bg-gray-700 text-white' : 'bg-white text-gray-800'}`}>
        <h3 className="text-xl font-bold mb-4">{title}</h3>
        <p className="mb-6">{message}</p>
        <div className="flex justify-end space-x-3">
          <button
            onClick={onCancel}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-gray-600 hover:bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

function Dashboard({ isDarkMode, activeTable = 'analytics', onNavigate }) {
  const [activeTab, setActiveTab] = useState(activeTable);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null); // Stores the selected project for details modal
  const [selectedEmployee, setSelectedEmployee] = useState(null); // Stores the selected employee for details modal
  const [selectedCompany, setSelectedCompany] = useState(null); // Stores the selected company for details modal
  const [selectedIndividual, setSelectedIndividual] = useState(null); // Stores the selected individual for details modal
  const [showEmployeeModal, setShowEmployeeModal] = useState(false); // Controls employee modal visibility
  const [analyticsData, setAnalyticsData] = useState({
    companies: [],
    employees: [],
    projects: [],
    individuals: [],
    scraperData: []
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('');
  const [filteredData, setFilteredData] = useState([]);

  // Update activeTab when activeTable prop changes
  React.useEffect(() => {
    setActiveTab(activeTable);
  }, [activeTable]);

  const tabs = [
    { id: 'analytics', title: 'Analytics', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 0l-2 2a1 1 0 101.414 1.414L8 10.414l1.293 1.293a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg> },
    { id: 'companies', title: 'Companies', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4zm3 1h6v4H7V5zm2 5h2v2H9v-2z" clipRule="evenodd" /></svg> },
    { id: 'employees', title: 'Employees', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg> },
    { id: 'individuals', title: 'Individuals', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg> },
    { id: 'projects', title: 'Projects', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm11 1H6v8l4-2 4 2V6z" clipRule="evenodd" /></svg> },
  ];

  // Chart colors for 3D effect
  const CHART_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347'];

  // Function to fetch analytics data
  const fetchAnalyticsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const endpoints = ['companies', 'employees', 'projects', 'individuals', 'scraper/data', 'leads'];
      const promises = endpoints.map(endpoint => 
        fetch(`/api/${endpoint}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        }).then(res => res.ok ? res.json() : [])
      );
      
      const [companies, employees, projects, individuals, scraperResponse, leads] = await Promise.all(promises);
      const scraperData = scraperResponse.data || [];
      
      // Use total counts from API responses instead of array lengths
      const analyticsData = {
        companies,
        employees, 
        projects,
        individuals,
        scraperData,
        leads: leads.leads || leads,
        // Store total counts for analytics
        totalCounts: {
          companies: companies.length,
          employees: employees.length,
          projects: projects.length, 
          individuals: individuals.length,
          scraperData: scraperResponse.total || scraperData.length,
          leads: leads.total || (leads.leads ? leads.leads.length : leads.length)
        }
      };
      
      console.log('Analytics data fetched:', analyticsData.totalCounts);
      setAnalyticsData(analyticsData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      setError('Failed to load analytics data');
      setLoading(false);
    }
  };

  // Function to fetch data based on active tab
  const fetchData = async (tab) => {
    if (tab === 'analytics') {
      await fetchAnalyticsData();
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      // Fetch data from actual database
      const response = await fetch(`/api/${tab}`, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        let errorMessage = `Failed to fetch ${tab}`;
        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          } else {
            const errorText = await response.text();
            errorMessage = errorText || errorMessage;
          }
        } catch (parseError) {
          console.error('Error parsing error response:', parseError);
        }
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      console.log(`Fetched ${tab} data:`, result);
      // Ensure result is an array
      if (Array.isArray(result)) {
        setData(result);
      } else {
        console.warn(`Expected array but got:`, typeof result, result);
        setData([]);
      }
      setLoading(false);
    } catch (err) {
      console.error(`Error fetching ${tab}:`, err);
      setError(`Failed to load ${tab}. Please try again.`);
      setLoading(false);
    }
  };

  // Fetch data when active tab changes
  useEffect(() => {
    fetchData(activeTab);
  }, [activeTab]);

  // Listen for scraper data updates
  useEffect(() => {
    const handleScraperDataUpdate = () => {
      if (activeTab === 'analytics') {
        fetchAnalyticsData();
      }
    };

    // Listen for custom events
    window.addEventListener('scraperDataUpdated', handleScraperDataUpdate);
    
    return () => {
      window.removeEventListener('scraperDataUpdated', handleScraperDataUpdate);
    };
  }, [activeTab]);

  // Filter and search functionality
  useEffect(() => {
    if (!data || data.length === 0) {
      setFilteredData([]);
      return;
    }

    let filtered = [...data];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(item => {
        const searchFields = getSearchFields(activeTab, item);
        return searchFields.some(field => 
          field && field.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );
      });
    }

    // Apply category filter
    if (filterBy) {
      filtered = filtered.filter(item => {
        return applyFilter(activeTab, item, filterBy);
      });
    }

    setFilteredData(filtered);
  }, [data, searchTerm, filterBy, activeTab]);

  // Get searchable fields based on table type
  const getSearchFields = (tableType, item) => {
    switch (tableType) {
      case 'companies':
        return [item.companyName, item.industry, item.country, item.email, item.website];
      case 'employees':
        return [item.name, item.email, item.title, item.department, item.employeeId];
      case 'individuals':
        return [item.firstName, item.lastName, item.email, item.country, item.linkedIn];
      case 'projects':
        return [item.title, item.client, item.service, item.year?.toString(), item.description];
      default:
        return [];
    }
  };

  // Apply filters based on table type
  const applyFilter = (tableType, item, filter) => {
    switch (tableType) {
      case 'companies':
        return filter === 'all' || item.industry === filter;
      case 'employees':
        return filter === 'all' || item.department === filter || item.position === filter;
      case 'individuals':
        return filter === 'all' || (item.isApplicant && filter === 'applicant') || (item.isInternee && filter === 'internee');
      case 'projects':
        return filter === 'all' || item.service === filter || item.year?.toString() === filter;
      default:
        return true;
    }
  };

  // Get filter options based on table type
  const getFilterOptions = (tableType) => {
    if (!data || data.length === 0) return [];
    
    switch (tableType) {
      case 'companies':
        return ['all', ...new Set(data.map(item => item.industry).filter(Boolean))];
      case 'employees':
        return ['all', ...new Set(data.map(item => item.department).filter(Boolean))];
      case 'individuals':
        return ['all', 'applicant', 'internee'];
      case 'projects':
        return ['all', ...new Set(data.map(item => item.service).filter(Boolean))];
      default:
        return ['all'];
    }
  };

  // Handle delete function - shows confirmation modal
  const handleDelete = (id) => {
    setItemToDelete(id);
    setShowConfirmModal(true);
  };

  // Confirms deletion after modal confirmation
  const confirmDeletion = async () => {
    setShowConfirmModal(false); // Close modal
    if (!itemToDelete) return;

    setLoading(true);
    try {
      // Make real API call for deletion
      const response = await fetch(`/api/${activeTab}/${itemToDelete}`, { 
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete ${activeTab} item`);
      }
      
      // Refresh data after deletion
      fetchData(activeTab);
      setItemToDelete(null); // Clear item to delete
    } catch (err) {
      console.error('Error deleting item:', err);
      setError(`Failed to delete ${activeTab} item. Please try again.`);
      setLoading(false);
    }
  };

  // Cancels deletion from modal
  const cancelDeletion = () => {
    setShowConfirmModal(false);
    setItemToDelete(null);
  };

  // Helper function to get full Tailwind color classes based on type
  const getTypeColorClasses = (type) => {
    // Mapping types to specific Tailwind color classes
    const colorMap = {
      // For services
      'Web Development': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Mobile App': { bg: 'bg-green-100', text: 'text-green-800' },
      'Design': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Cloud': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Marketing': { bg: 'bg-pink-100', text: 'text-pink-800' },
      // For individuals
      'Full-time': { bg: 'bg-green-100', text: 'text-green-800' },
      'Part-time': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Contract': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Freelance': { bg: 'bg-orange-100', text: 'text-orange-800' },
      'Internship': { bg: 'bg-pink-100', text: 'text-pink-800' },
      'Student': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Applicant': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    };
    const defaultColors = { bg: 'bg-gray-100', text: 'text-gray-800' };
    return colorMap[type] || defaultColors;
  };

  // Render Analytics Dashboard with 3D Charts
  const renderAnalyticsDashboard = () => {
    const { companies, employees, projects, individuals, scraperData, leads, totalCounts } = analyticsData;
    
    // Prepare data for charts using total counts
    const overviewData = [
      { name: 'Companies', count: totalCounts?.companies || companies.length, color: '#8884d8' },
      { name: 'Employees', count: totalCounts?.employees || employees.length, color: '#82ca9d' },
      { name: 'Projects', count: totalCounts?.projects || projects.length, color: '#ffc658' },
      { name: 'Individuals', count: totalCounts?.individuals || individuals.length, color: '#ff7300' },
      { name: 'Scraper Data', count: totalCounts?.scraperData || scraperData.length, color: '#8dd1e1' },
      { name: 'Leads', count: totalCounts?.leads || leads.length, color: '#d084d0' }
    ];

    // Employee department distribution
    const departmentData = employees.reduce((acc, emp) => {
      const dept = emp.department || 'Unknown';
      acc[dept] = (acc[dept] || 0) + 1;
      return acc;
    }, {});
    
    const departmentChartData = Object.entries(departmentData).map(([dept, count]) => ({
      name: dept,
      value: count
    }));

    // Project timeline data
    const projectTimelineData = projects.map(project => ({
      name: project.title?.substring(0, 15) + '...' || 'Untitled',
      year: project.year || new Date().getFullYear(),
      duration: project.endDate && project.startDate ? 
        Math.ceil((new Date(project.endDate) - new Date(project.startDate)) / (1000 * 60 * 60 * 24)) : 30
    })).slice(0, 10);

    return (
      <div className="space-y-8">
        {/* Overview Cards with 3D Effect */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
          {overviewData.map((item, index) => (
            <div key={item.name} className={`p-6 rounded-2xl shadow-2xl transform hover:scale-105 transition-all duration-300 ${
              isDarkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700' : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200'
            } hover:shadow-3xl`} style={{
              boxShadow: isDarkMode ? 
                `0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)` :
                `0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px ${item.color}20`
            }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>{item.name}</p>
                  <p className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`} style={{ color: item.color }}>
                    {item.count}
                  </p>
                </div>
                <div className="p-3 rounded-full" style={{ backgroundColor: `${item.color}20` }}>
                  <div className="w-8 h-8 rounded-full" style={{ backgroundColor: item.color }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Overview Bar Chart */}
          <div className={`p-6 rounded-2xl shadow-2xl ${
            isDarkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700' : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200'
          }`} style={{
            boxShadow: isDarkMode ? 
              '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)' :
              '0 25px 50px -12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
          }}>
            <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Overview Statistics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={overviewData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="name" stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <YAxis stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
                  }}
                />
                <Bar dataKey="count" fill="#8884d8" radius={[8, 8, 0, 0]}>
                  {overviewData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Department Distribution Pie Chart */}
          <div className={`p-6 rounded-2xl shadow-2xl ${
            isDarkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700' : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200'
          }`} style={{
            boxShadow: isDarkMode ? 
              '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)' :
              '0 25px 50px -12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
          }}>
            <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Employee Departments</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentChartData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {departmentChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Timeline */}
        {projectTimelineData.length > 0 && (
          <div className={`p-6 rounded-2xl shadow-2xl ${
            isDarkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700' : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200'
          }`} style={{
            boxShadow: isDarkMode ? 
              '0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)' :
              '0 25px 50px -12px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.8)'
          }}>
            <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Project Duration Analysis</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={projectTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#374151' : '#e5e7eb'} />
                <XAxis dataKey="name" stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <YAxis stroke={isDarkMode ? '#9ca3af' : '#6b7280'} />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="duration" 
                  stroke="#8884d8" 
                  fill="url(#colorDuration)" 
                  strokeWidth={3}
                />
                <defs>
                  <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    );
  };

  // Render add new row for companies
  const renderAddNewCompanyRow = () => {
    if (!isAddingNewRow) return null;

    return (
      <tr className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Company Name"
            value={newRowData.companyName || ''}
            onChange={(e) => setNewRowData({...newRowData, companyName: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Industry"
            value={newRowData.industry || ''}
            onChange={(e) => setNewRowData({...newRowData, industry: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Country"
            value={newRowData.country || ''}
            onChange={(e) => setNewRowData({...newRowData, country: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Selected Individuals"
            value={newRowData.selectedIndividuals || ''}
            onChange={(e) => setNewRowData({...newRowData, selectedIndividuals: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="email"
            placeholder="Email"
            value={newRowData.email || ''}
            onChange={(e) => setNewRowData({...newRowData, email: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex space-x-2">
            <button
              onClick={handleAddNewRow}
              className="text-green-600 hover:text-green-800"
            >
              ✓ Save
            </button>
            <button
              onClick={handleCancelNewRow}
              className="text-red-600 hover:text-red-800"
            >
              ✕ Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // Render companies table
  const renderCompaniesTable = () => {
    return (
      <div>
        <div className="mb-4">
          <button
            onClick={() => setIsAddingNewRow(true)}
            disabled={isAddingNewRow}
            className={`px-4 py-2 rounded-lg flex items-center ${isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors duration-150 disabled:opacity-50`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add New Company
          </button>
        </div>
        <table className={`min-w-full divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} rounded-lg overflow-hidden`}>
          <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Company
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Industry
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Country
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Contact
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
            {renderAddNewCompanyRow()}
          {(searchTerm || filterBy ? filteredData : data).map((company) => (
            <tr key={company._id} className={`hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} transition-colors duration-150`}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="flex-shrink-0 h-10 w-10">
                    {company.logo ? (
                      <img className="h-10 w-10 rounded-full object-cover" src={company.logo} alt={company.companyName || 'Company'} onError={(e) => { e.target.onerror = null; e.target.src = `https://placehold.co/40x40/${isDarkMode ? '4B5563' : 'E5E7EB'}/${isDarkMode ? 'FFFFFF' : '1F2937'}?text=${company.companyName?.charAt(0) || 'C'}`; }} />
                    ) : (
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-gray-600' : 'bg-gray-200'}`}>
                        <span className="text-lg font-medium">{company.companyName?.charAt(0) || 'C'}</span>
                      </div>
                    )}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm font-medium">{company.companyName}</div>
                    {company.totalEmployees && (
                      <div className="text-sm text-gray-500">{company.totalEmployees} employees</div>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">{company.industry || 'N/A'}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">{company.country || 'N/A'}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">
                  {company.email && (
                    <a href={`mailto:${company.email}`} className="text-indigo-500 hover:underline block">
                      {company.email}
                    </a>
                  )}
                  {company.website && (
                    <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center text-indigo-500 hover:underline mt-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                      </svg>
                      Website
                    </a>
                  )}
                  {company.linkedIn && (
                    <a href={company.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center text-indigo-500 hover:underline mt-1">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                      </svg>
                      LinkedIn
                    </a>
                  )}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSelectedCompany(company)}
                    className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white transition-colors duration-150`}
                  >
                    View
                  </button>
                  <button
                      onClick={() => onNavigate && onNavigate('editCompany', company._id)}
                      className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-yellow-500 hover:bg-yellow-600'} text-white transition-colors duration-150`}
                    >
                      Edit
                    </button>
                  <button
                    onClick={() => handleDelete(company._id)}
                    className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors duration-150`}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Render add new row for individuals
  const renderAddNewIndividualRow = () => {
    if (!isAddingNewRow) return null;

    return (
      <tr className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Full Name"
            value={newRowData.name || ''}
            onChange={(e) => setNewRowData({...newRowData, name: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <select
            value={newRowData.type || 'Regular'}
            onChange={(e) => setNewRowData({...newRowData, type: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          >
            <option value="Regular">Regular</option>
            <option value="Applicant">Applicant</option>
            <option value="Internee">Internee</option>
          </select>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Country"
            value={newRowData.country || ''}
            onChange={(e) => setNewRowData({...newRowData, country: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="email"
            placeholder="Email"
            value={newRowData.email || ''}
            onChange={(e) => setNewRowData({...newRowData, email: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex space-x-2">
            <button
              onClick={handleAddNewRow}
              className="text-green-600 hover:text-green-800"
            >
              ✓ Save
            </button>
            <button
              onClick={handleCancelNewRow}
              className="text-red-600 hover:text-red-800"
            >
              ✕ Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // Render individuals table
  const renderIndividualsTable = () => {
    return (
      <div>
        <div className="mb-4">
          <button
            onClick={() => setIsAddingNewRow(true)}
            disabled={isAddingNewRow}
            className={`px-4 py-2 rounded-lg flex items-center ${isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors duration-150 disabled:opacity-50`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add New Individual
          </button>
        </div>
        <table className={`min-w-full divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} rounded-lg overflow-hidden`}>
          <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Type
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Country
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Contact
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
            {renderAddNewIndividualRow()}
          {(searchTerm || filterBy ? filteredData : data).map((individual) => {
            // Determine individual type
            let type = 'Regular';
            if (individual.isApplicant) type = individual.applicationType || 'Applicant';
            if (individual.isInternee) type = 'Internee';
            if (individual.isStudent) type = 'Student';
            
            const colors = getTypeColorClasses(type);
            const fullName = `${individual.firstName || ''} ${individual.lastName || ''}`.trim();
            
            return (
              <tr key={individual._id} className={`hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} transition-colors duration-150`}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-indigo-600' : 'bg-indigo-100'} ${isDarkMode ? 'text-white' : 'text-indigo-800'}`}>
                        <span className="text-lg font-medium">{fullName?.charAt(0) || 'U'}</span>
                      </div>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium">{fullName}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors.bg} ${colors.text}`}>
                    {type}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm">{individual.country || 'N/A'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm">
                    {individual.email && (
                      <a href={`mailto:${individual.email}`} className="text-indigo-500 hover:underline block">
                        {individual.email}
                      </a>
                    )}
                    {individual.linkedIn && (
                      <a href={individual.linkedIn} target="_blank" rel="noopener noreferrer" className="flex items-center text-indigo-500 hover:underline mt-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                        </svg>
                        LinkedIn
                      </a>
                    )}
                    {individual.whatsAppNumber && (
                      <div className="flex items-center text-green-500 mt-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                        </svg>
                        {individual.whatsAppNumber}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedIndividual(individual)}
                      className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white transition-colors duration-150`}
                    >
                      View
                    </button>
                    <button
                      onClick={() => onNavigate && onNavigate('editIndividual', individual._id)}
                      className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-yellow-500 hover:bg-yellow-600'} text-white transition-colors duration-150`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(individual._id)}
                      className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors duration-150`}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
          </tbody>
        </table>
      </div>
    );
  };

  // Render add new row for projects
  const renderAddNewProjectRow = () => {
    if (!isAddingNewRow) return null;

    return (
      <tr className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Project Title"
            value={newRowData.title || ''}
            onChange={(e) => setNewRowData({...newRowData, title: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Service"
            value={newRowData.service || ''}
            onChange={(e) => setNewRowData({...newRowData, service: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="number"
            placeholder="Year"
            value={newRowData.year || ''}
            onChange={(e) => setNewRowData({...newRowData, year: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Client Name"
            value={newRowData.client || ''}
            onChange={(e) => setNewRowData({...newRowData, client: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="date"
            placeholder="Start Date"
            value={newRowData.startDate || ''}
            onChange={(e) => setNewRowData({...newRowData, startDate: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex space-x-2">
            <button
              onClick={handleAddNewRow}
              className="text-green-600 hover:text-green-800"
            >
              ✓ Save
            </button>
            <button
              onClick={handleCancelNewRow}
              className="text-red-600 hover:text-red-800"
            >
              ✕ Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // Render projects table
  const renderProjectsTable = () => {
    return (
      <div>
        <div className="mb-4">
          <button
            onClick={() => setIsAddingNewRow(true)}
            disabled={isAddingNewRow}
            className={`px-4 py-2 rounded-lg flex items-center ${isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors duration-150 disabled:opacity-50`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add New Project
          </button>
        </div>
        <table className={`min-w-full divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} rounded-lg overflow-hidden`}>
          <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Project
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Service
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Year
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Client Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Duration
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
            {renderAddNewProjectRow()}
            {(searchTerm || filterBy ? filteredData : data).map((project) => (
            <tr key={project._id} className={`hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} transition-colors duration-150`}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium">{project.title}</div>
                {project.description && (
                  <div className="text-sm text-gray-500 truncate max-w-xs">{project.description}</div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTypeColorClasses(project.service).bg} ${getTypeColorClasses(project.service).text}`}>
                  {project.service}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">{project.year}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">{project.client}</div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm">
                  {project.startDate && project.endDate ? (
                    <span>
                      {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                    </span>
                  ) : (
                    'N/A'
                  )}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setSelectedProject(project)}
                    className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-indigo-500 hover:bg-indigo-600'} text-white transition-colors duration-150 flex items-center`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    View
                  </button>
                  <button
                    onClick={() => onNavigate && onNavigate('editProject', project._id)}
                    className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-yellow-500 hover:bg-yellow-600'} text-white transition-colors duration-150 flex items-center`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(project._id)} 
                    className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors duration-150 flex items-center`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" clipRule="evenodd" />
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
          </tbody>
        </table>
      </div>
    );
  };

  
  // Handle add new item based on active tab
  const handleAddNew = () => {
    if (!onNavigate) return;
    
    // Navigate to the appropriate form based on active tab
    switch (activeTab) {
      case 'companies':
        onNavigate('addCompany');
        break;
      case 'employees':
        onNavigate('addTeam');
        break;
      case 'individuals':
        onNavigate('addIndividual');
        break;
      case 'projects':
        onNavigate('addProject');
        break;
      default:
        break;
    }
  };

  // Render content based on active tab
  const renderContent = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className={`animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 ${isDarkMode ? 'border-white' : 'border-indigo-600'}`}></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="text-red-500 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            <p>{error}</p>
          </div>
        </div>
      );
    }

    // For analytics, check if analyticsData is empty, for other tabs check data array
    if (activeTab === 'analytics') {
      const { companies, employees, projects, individuals, scraperData } = analyticsData;
      const hasData = companies.length > 0 || employees.length > 0 || projects.length > 0 || individuals.length > 0 || scraperData.length > 0;
      
      if (!hasData) {
        return (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p className="text-gray-500">No analytics data available. Add some companies, employees, projects, individuals, or scraper data to see the dashboard.</p>
            </div>
          </div>
        );
      }
    } else if (data.length === 0) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500">No data available. Add some items to get started.</p>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'analytics':
        return renderAnalyticsDashboard();
      // case 'services':
      //   return renderServicesTable();
      case 'companies':
        return renderCompaniesTable();
      case 'employees':
        return renderEmployeesTable();
      case 'individuals':
        return renderIndividualsTable();
      case 'projects':
        return renderProjectsTable();
      default:
        return null;
    }
  };

  // Get tab color based on tab id
  const getTabColor = (tabId) => {
    switch (tabId) {
      case 'analytics':
        return isDarkMode ? 'bg-indigo-800' : 'bg-indigo-500';
      // case 'services':
      //   return isDarkMode ? 'bg-blue-800' : 'bg-blue-500';
      case 'companies':
        return isDarkMode ? 'bg-green-800' : 'bg-green-500';
      case 'employees':
        return isDarkMode ? 'bg-purple-800' : 'bg-purple-500';
      case 'individuals':
        return isDarkMode ? 'bg-yellow-800' : 'bg-yellow-500';
      case 'projects':
        return isDarkMode ? 'bg-red-800' : 'bg-red-500';
      default:
        return isDarkMode ? 'bg-gray-700' : 'bg-gray-200';
    }
  };

  // Add new row state
  const [isAddingNewRow, setIsAddingNewRow] = useState(false);
  const [newRowData, setNewRowData] = useState({});

  // Handle adding new row
  const handleAddNewRow = async () => {
    try {
      // Prepare data based on active tab
      let dataToSend = { ...newRowData };
      
      // Add specific fields based on tab
      if (activeTab === 'individuals') {
        if (newRowData.type === 'Applicant') {
          dataToSend.isApplicant = true;
          dataToSend.applicationType = newRowData.type;
        } else if (newRowData.type === 'Internee') {
          dataToSend.isInternee = true;
        }
      } else if (activeTab === 'companies') {
        // For companies, format selectedIndividuals as JSON string if provided
        if (dataToSend.selectedIndividuals && typeof dataToSend.selectedIndividuals === 'string') {
          // Convert comma-separated string to array of objects
          const individuals = dataToSend.selectedIndividuals.split(',').map(name => ({
            individual: name.trim(),
            designation: ''
          }));
          dataToSend.selectedIndividuals = JSON.stringify(individuals);
        }
      }
      
      let response;
      
      if (activeTab === 'companies' || activeTab === 'individuals' || activeTab === 'projects') {
        // For companies, individuals, and projects, use FormData due to file upload middleware
        const formData = new FormData();
        Object.keys(dataToSend).forEach(key => {
          if (dataToSend[key] !== undefined && dataToSend[key] !== null) {
            formData.append(key, dataToSend[key]);
          }
        });
        
        response = await fetch(`/api/${activeTab}`, {
          method: 'POST',
          body: formData,
        });
      } else {
        // For other tabs (employees), use JSON
        response = await fetch(`/api/${activeTab}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataToSend),
        });
      }

      if (response.ok) {
        const newItem = await response.json();
        setData(prevData => [...prevData, newItem]);
        setNewRowData({});
        setIsAddingNewRow(false);
        alert('New item added successfully!');
        // Refresh data to get updated list
        fetchData(activeTab);
      } else {
        let errorMessage = 'Failed to add new item';
        try {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
          } else {
            const errorText = await response.text();
            // Check if the response text is valid and not empty
            if (errorText && errorText.trim() !== '') {
              errorMessage = errorText;
            }
          }
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
          // If parsing fails, use the status text or a generic message
          errorMessage = response.statusText || 'Server returned an invalid response';
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error adding new item:', error);
      alert(`Failed to add new item: ${error.message}`);
    }
  };

  // Cancel adding new row
  const handleCancelNewRow = () => {
    setNewRowData({});
    setIsAddingNewRow(false);
  };

  // Render add new row for employees
  const renderAddNewEmployeeRow = () => {
    if (!isAddingNewRow) return null;

    return (
      <tr className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Enter name"
            value={newRowData.name || ''}
            onChange={(e) => setNewRowData({...newRowData, name: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Employee ID"
            value={newRowData.employeeId || ''}
            onChange={(e) => setNewRowData({...newRowData, employeeId: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="email"
            placeholder="Email"
            value={newRowData.email || ''}
            onChange={(e) => setNewRowData({...newRowData, email: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Department"
            value={newRowData.department || ''}
            onChange={(e) => setNewRowData({...newRowData, department: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <input
            type="text"
            placeholder="Title"
            value={newRowData.title || ''}
            onChange={(e) => setNewRowData({...newRowData, title: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          />
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <select
            value={newRowData.status || 'in'}
            onChange={(e) => setNewRowData({...newRowData, status: e.target.value})}
            className={`w-full px-2 py-1 rounded border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'}`}
          >
            <option value="in">Active</option>
            <option value="out">Inactive</option>
          </select>
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
          <div className="flex space-x-2">
            <button
              onClick={handleAddNewRow}
              className="text-green-600 hover:text-green-800"
            >
              ✓ Save
            </button>
            <button
              onClick={handleCancelNewRow}
              className="text-red-600 hover:text-red-800"
            >
              ✕ Cancel
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // Render employees table
  const renderEmployeesTable = () => {
    return (
      <div>
        <div className="mb-4">
          <button
            onClick={() => setIsAddingNewRow(true)}
            disabled={isAddingNewRow}
            className={`px-4 py-2 rounded-lg flex items-center ${isDarkMode ? 'bg-green-600 hover:bg-green-700' : 'bg-green-500 hover:bg-green-600'} text-white transition-colors duration-150 disabled:opacity-50`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add New Employee
          </button>
        </div>
        <table className={`min-w-full divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} rounded-lg overflow-hidden`}>
          <thead className={isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}>
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Name
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Employee ID
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Email
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Department
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Title
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDarkMode ? 'divide-gray-700' : 'divide-gray-200'} ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
            {renderAddNewEmployeeRow()}
            {(searchTerm || filterBy ? filteredData : data).map((employee) => {
              return (
                <tr key={employee._id} className={`hover:${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} transition-colors duration-150`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium">{employee.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">{employee.employeeId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">{employee.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">{employee.department}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">{employee.title}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${employee.status === 'in' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {employee.status === 'in' ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setSelectedEmployee(employee);
                          setShowEmployeeModal(true);
                        }}
                        className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} text-white transition-colors duration-150`}
                      >
                        View
                      </button>
                      <button
                        onClick={() => onNavigate && onNavigate('editEmployee', employee._id)}
                        className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-yellow-600 hover:bg-yellow-700' : 'bg-yellow-500 hover:bg-yellow-600'} text-white transition-colors duration-150`}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(employee._id)}
                        className={`px-3 py-1 rounded-md ${isDarkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} text-white transition-colors duration-150`}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className={`p-8 rounded-2xl shadow-2xl ${isDarkMode ? 'bg-gray-800/70 backdrop-blur-lg border border-white/20 text-white' : 'bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-800'}`}>
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6">
        <h2 className="text-3xl font-extrabold mb-4 sm:mb-0">
          {activeTab === 'analytics' ? 'Dashboard' : 
           activeTab === 'companies' ? 'View Companies' :
           activeTab === 'employees' ? 'View Employees' :
           activeTab === 'individuals' ? 'View Individuals' :
           activeTab === 'projects' ? 'View Projects' : 'Dashboard'}
        </h2>
        <div className="flex flex-wrap justify-center sm:justify-end gap-2">
          <button 
            onClick={() => fetchData(activeTab)}
            className={`px-4 py-2 rounded-lg flex items-center ${isDarkMode ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'} transition-colors duration-150`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Search and Filter Controls - Only show for table views */}
      {activeTab !== 'analytics' && (
        <div className={`mb-6 p-4 rounded-lg ${isDarkMode ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            {/* Search Input */}
            <div className="flex-1 w-full sm:w-auto">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder={`Search ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
                    isDarkMode 
                      ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-300' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            {/* Filter Dropdown */}
            <div className="w-full sm:w-auto">
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-600 border-gray-500 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="">All Categories</option>
                {getFilterOptions(activeTab).slice(1).map((option) => (
                  <option key={option} value={option}>
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            {(searchTerm || filterBy) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterBy('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-600 hover:bg-gray-500 text-white' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Results Count */}
          {activeTab !== 'analytics' && (
            <div className={`mt-3 text-sm ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Showing {(searchTerm || filterBy) ? filteredData.length : data.length} of {data.length} {activeTab}
              {searchTerm && ` matching "${searchTerm}"`}
              {filterBy && ` in category "${filterBy}"`}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className="overflow-x-auto rounded-lg">
        {renderContent()}
      </div>

      {/* Project Details Modal */}
      <ProjectDetailsModal
        show={selectedProject !== null}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        isDarkMode={isDarkMode}
      />

      {/* Employee Details Modal */}
      {selectedEmployee && (
        <EmployeeDetailsModal
          employee={selectedEmployee}
          onClose={() => {
            setSelectedEmployee(null);
            setShowEmployeeModal(false);
          }}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Company Details Modal */}
      {selectedCompany && (
        <CompanyDetailsModal
          company={selectedCompany}
          onClose={() => setSelectedCompany(null)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Individual Details Modal */}
      {selectedIndividual && (
        <IndividualDetailsModal
          individual={selectedIndividual}
          onClose={() => setSelectedIndividual(null)}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        show={showConfirmModal}
        title="Confirm Deletion"
        message="Are you sure you want to delete this item? This action cannot be undone."
        onConfirm={confirmDeletion}
        onCancel={cancelDeletion}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}

// Project Details Modal Component
const ProjectDetailsModal = ({ show, project, onClose, isDarkMode }) => { 
  if (!show || !project) {
    return null;
  }

  // Helper function to get full Tailwind color classes based on type
  const getTypeColorClasses = (type) => {
    // Mapping types to specific Tailwind color classes
    const colorMap = {
      // For services
      'Web Development': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Mobile App': { bg: 'bg-green-100', text: 'text-green-800' },
      'Design': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Cloud': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Marketing': { bg: 'bg-pink-100', text: 'text-pink-800' },
      // For individuals
      'Full-time': { bg: 'bg-green-100', text: 'text-green-800' },
      'Part-time': { bg: 'bg-blue-100', text: 'text-blue-800' },
      'Contract': { bg: 'bg-purple-100', text: 'text-purple-800' },
      'Freelance': { bg: 'bg-orange-100', text: 'text-orange-800' },
      'Internship': { bg: 'bg-pink-100', text: 'text-pink-800' },
      'Student': { bg: 'bg-indigo-100', text: 'text-indigo-800' },
      'Applicant': { bg: 'bg-yellow-100', text: 'text-yellow-800' },
    };
    const defaultColors = { bg: 'bg-gray-100', text: 'text-gray-800' };
    return colorMap[type] || defaultColors;
  }; 
 
  return ( 
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto"> 
      <div className={`rounded-lg p-6 shadow-xl max-w-4xl w-full transform transition-all duration-300 ease-out ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}> 
        <div className="flex justify-between items-center mb-6"> 
          <h3 className="text-2xl font-bold">{project.title}</h3> 
          <button  
            onClick={onClose} 
            className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`} 
          > 
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"> 
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /> 
            </svg> 
          </button> 
        </div> 
 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> 
          <div> 
            <h4 className="text-lg font-semibold mb-2">Project Details</h4> 
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} mb-4`}> 
              <div className="mb-3"> 
                <span className="block text-sm font-medium mb-1">Service Type</span> 
                <span className={`px-2 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getTypeColorClasses(project.service).bg} ${getTypeColorClasses(project.service).text}`}> 
                  {project.service} 
                </span> 
              </div> 
              <div className="mb-3"> 
                <span className="block text-sm font-medium mb-1">Client Name</span> 
                <span className="text-base">{project.client}</span> 
              </div> 
              {project.clientProject && (
                <div className="mb-3"> 
                  <span className="block text-sm font-medium mb-1">Employee Name</span> 
                  <span className="text-base">{project.clientProject}</span> 
                </div>
              )} 
              <div className="mb-3"> 
                <span className="block text-sm font-medium mb-1">Year</span> 
                <span className="text-base">{project.year}</span> 
              </div> 
              <div className="mb-3"> 
                <span className="block text-sm font-medium mb-1">Timeline</span> 
                <span className="text-base"> 
                  {project.startDate && project.endDate ? ( 
                    <> 
                      {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()} 
                    </> 
                  ) : ( 
                    'N/A' 
                  )} 
                </span> 
              </div> 
            </div> 
          </div> 
 
          <div> 
            <h4 className="text-lg font-semibold mb-2">Description</h4> 
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} mb-4`}> 
              <p className="text-base whitespace-pre-line">{project.description || 'No description available.'}</p> 
            </div> 
 
            {((project.documentLinks && project.documentLinks.length > 0) || (project.documents && project.documents.length > 0)) && ( 
              <div className="mt-4"> 
                <h4 className="text-lg font-semibold mb-2">Documents</h4> 
                <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}> 
                  <ul className="space-y-2"> 
                    {project.documentLinks && project.documentLinks.map((link, index) => ( 
                      <li key={`${project._id}-link-${index}-${link.substring(0, 20)}`}> 
                        <a  
                          href={link}  
                          target="_blank"  
                          rel="noopener noreferrer" 
                          className="text-indigo-500 hover:underline flex items-center" 
                        > 
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"> 
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> 
                          </svg> 
                          Document Link {index + 1} 
                        </a> 
                      </li> 
                    ))} 
                    {project.documents && project.documents.map((doc, index) => ( 
                      <li key={`${project._id}-doc-${index}-${doc.filename || doc.name}`}> 
                        <a  
                          href={`/api/projects/${project._id}/documents/${doc.filename}/download`}  
                          download={doc.name}
                          className="text-green-500 hover:underline flex items-center" 
                        > 
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"> 
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> 
                          </svg> 
                          {doc.name} 
                        </a> 
                      </li> 
                    ))} 
                  </ul> 
                </div> 
              </div> 
            )} 
          </div> 
        </div> 
 
        {project.screenshots && project.screenshots.length > 0 && ( 
          <div className="mt-6"> 
            <h4 className="text-lg font-semibold mb-2">Screenshots</h4> 
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"> 
              {project.screenshots.map((screenshot, index) => ( 
                <div key={`${project._id}-screenshot-${index}-${screenshot}`} className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 relative group"> 
                  <img  
                    src={`/uploads/${screenshot}`}  
                    alt={`Project screenshot ${index + 1}`}  
                    className="w-full h-48 object-cover" 
                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x300?text=Image+Not+Available'; }} 
                  /> 
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center"> 
                    <a 
                      href={`/uploads/${screenshot}`} 
                      download={`screenshot-${index + 1}.jpg`} 
                      className="bg-white text-gray-800 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors duration-150 flex items-center" 
                    > 
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"> 
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /> 
                      </svg> 
                      Download 
                    </a> 
                  </div> 
                </div> 
              ))} 
            </div> 
          </div> 
        )} 
 
        <div className="mt-8 flex justify-end"> 
          <button 
            onClick={onClose} 
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-gray-600 hover:bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`} 
          > 
            Close 
          </button> 
        </div> 
      </div> 
    </div> 
  ); 
};

// Company Details Modal Component
const CompanyDetailsModal = ({ company, onClose, isDarkMode }) => {
  if (!company) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`rounded-lg p-6 shadow-xl max-w-4xl w-full transform transition-all duration-300 ease-out ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">{company.companyName}</h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-semibold mb-2">Company Information</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              <div><strong>Industry:</strong> {company.industry || 'N/A'}</div>
              <div><strong>Country:</strong> {company.country || 'N/A'}</div>
              <div><strong>Total Employees:</strong> {company.totalEmployees || 'N/A'}</div>
              <div><strong>Start Date:</strong> {company.startDate ? new Date(company.startDate).toLocaleDateString() : 'N/A'}</div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-2">Contact & Links</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              <div><strong>Email:</strong> {company.email ? <a href={`mailto:${company.email}`} className="text-blue-500 hover:underline">{company.email}</a> : 'N/A'}</div>
              <div><strong>Website:</strong> {company.website ? <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{company.website}</a> : 'N/A'}</div>
              <div><strong>LinkedIn:</strong> {company.linkedIn ? <a href={company.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View Profile</a> : 'N/A'}</div>
            </div>
          </div>
        </div>

        {(company.services || company.products) && (
          <div className="mt-6">
            <h4 className="text-lg font-semibold mb-2">Services & Products</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              {company.services && <div><strong>Services:</strong> {company.services}</div>}
              {company.products && <div><strong>Products:</strong> {company.products}</div>}
            </div>
          </div>
        )}

        {company.selectedIndividuals && company.selectedIndividuals.length > 0 && (
          <div className="mt-6">
            <h4 className="text-lg font-semibold mb-2">Selected Individuals</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              {company.selectedIndividuals.map((item, index) => (
                <div key={`${company._id}-individual-${index}-${item.individual || 'unknown'}`} className={`p-3 rounded border ${isDarkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-200 bg-white'}`}>
                  <div className="font-medium text-lg">
                    {item.individual || 'Unknown Individual'}
                  </div>
                  {item.designation && (
                    <div className={`text-sm mt-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      <strong>Designation:</strong> {item.designation}
                    </div>
                  )}

                </div>
              ))}
            </div>
          </div>
        )}

        {company.documents && company.documents.length > 0 && (
          <div className="mt-6">
            <h4 className="text-lg font-semibold mb-2">Documents</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-2`}>
              {company.documents.map((doc, index) => (
                <a
                  key={doc._id || index}
                  href={`/api/companies/${company._id}/documents/${doc._id}/download`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center p-3 rounded border transition-colors ${isDarkMode ? 'border-gray-600 bg-gray-800 hover:bg-gray-700' : 'border-gray-200 bg-white hover:bg-gray-50'} hover:shadow-md`}
                >
                  <span className="text-2xl mr-3">📄</span>
                  <div>
                    <div className="font-medium">{doc.name}</div>
                    <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Click to download</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-gray-600 hover:bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Individual Details Modal Component
const IndividualDetailsModal = ({ individual, onClose, isDarkMode }) => {
  if (!individual) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className={`rounded-lg p-6 shadow-xl max-w-4xl w-full transform transition-all duration-300 ease-out ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800'}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold">{individual.firstName} {individual.lastName}</h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-lg font-semibold mb-2">Personal Information</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              <div><strong>Email:</strong> {individual.email ? <a href={`mailto:${individual.email}`} className="text-blue-500 hover:underline">{individual.email}</a> : 'N/A'}</div>
              <div><strong>Country:</strong> {individual.country || 'N/A'}</div>
              <div><strong>WhatsApp:</strong> {individual.whatsAppNumber || 'N/A'}</div>
              <div><strong>Type:</strong> 
                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${
                  individual.isApplicant ? 'bg-blue-100 text-blue-800' :
                  individual.isInternee ? 'bg-green-100 text-green-800' :
                  individual.isStudent ? 'bg-purple-100 text-purple-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {individual.isApplicant ? (individual.applicationType || 'Applicant') :
                   individual.isInternee ? 'Internee' :
                   individual.isStudent ? 'Student' : 'Regular'}
                </span>
              </div>
              <div><strong>Created:</strong> {new Date(individual.createdAt).toLocaleDateString()}</div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-2">Professional Links</h4>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} space-y-3`}>
              <div><strong>LinkedIn:</strong> {individual.linkedIn ? <a href={individual.linkedIn} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">View Profile</a> : 'N/A'}</div>
              {individual.socialMediaLinks && individual.socialMediaLinks.length > 0 && (
                <div>
                  <strong>Social Media:</strong>
                  <div className="mt-2 space-y-1">
                    {individual.socialMediaLinks.map((link, index) => (
                      <div key={`${individual._id}-social-${index}-${link.substring(0, 10)}`}>
                        <a href={link} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline block">
                          {link}
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-lg font-medium transition-colors duration-150 ${isDarkMode ? 'bg-gray-600 hover:bg-gray-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
