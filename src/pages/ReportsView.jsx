import React, { useState, useEffect } from 'react';
import { FiEye, FiDownload, FiTrash2, FiCalendar, FiMessageSquare, FiTag, FiSearch, FiFilter } from 'react-icons/fi';
import { jsPDF } from 'jspdf';

const ReportsView = ({ isDarkMode }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  // Load reports from backend
  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async () => {
    try {
      setLoading(true);
      // Fetch all reports by setting a high limit
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports?limit=10000`);
      const data = await response.json();
      if (data.success) {
        setReports(data.reports);
      }
    } catch (error) {
      console.error('Error loading reports:', error);
    } finally {
      setLoading(false);
    }
  };

  // Delete report
  const deleteReport = async (reportId) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports/${reportId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setReports(prev => prev.filter(report => report._id !== reportId));
      }
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  // Download report as PDF
  const downloadReportPDF = (report) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let yPosition = margin;
    
    // Title
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text(report.title, margin, yPosition);
    yPosition += 15;
    
    // Date and company
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Company: ${report.companyName}`, margin, yPosition);
    yPosition += 8;
    doc.text(`Date: ${new Date(report.createdAt).toLocaleDateString()}`, margin, yPosition);
    yPosition += 8;
    doc.text(`Type: ${report.analysisType}`, margin, yPosition);
    yPosition += 15;
    
    // Summary
    if (report.summary) {
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Summary:', margin, yPosition);
      yPosition += 8;
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const summaryLines = doc.splitTextToSize(report.summary, pageWidth - 2 * margin);
      doc.text(summaryLines, margin, yPosition);
      yPosition += summaryLines.length * 5 + 10;
    }
    
    // Chat history
    if (report.chatHistory && report.chatHistory.length > 0) {
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Chat History:', margin, yPosition);
      yPosition += 10;
      
      report.chatHistory.forEach((message, index) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = margin;
        }
        
        // Message header
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        const sender = message.role === 'user' ? 'User' : 'AI Assistant';
        doc.text(`${sender}:`, margin, yPosition);
        yPosition += 6;
        
        // Message content
        doc.setFont(undefined, 'normal');
        const lines = doc.splitTextToSize(message.content, pageWidth - 2 * margin);
        doc.text(lines, margin, yPosition);
        yPosition += lines.length * 4 + 8;
      });
    }
    
    doc.save(`${report.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`);
  };

  // Filter reports
  const filteredReports = reports.filter(report => {
    const matchesSearch = report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    const matchesType = filterType === 'all' || report.analysisType === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // View report details
  const viewReport = (report) => {
    setSelectedReport(report);
    setShowReportModal(true);
  };

  if (loading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${
      isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
    }`}>
      {/* Header */}
      <div className={`border-b ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Reports Dashboard
              </h1>
              <p className={`mt-1 text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                View and manage all saved analysis reports
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              isDarkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-600'
            }`}>
              {filteredReports.length} Reports
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={`border-b ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
              />
            </div>
            
            {/* Status Filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="archived">Archived</option>
            </select>
            
            {/* Type Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className={`px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
            >
              <option value="all">All Types</option>
              <option value="website">Website</option>
              <option value="document">Document</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredReports.length === 0 ? (
          <div className={`text-center py-12 ${
            isDarkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            <FiMessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No reports found</h3>
            <p>Start a conversation and save it as a report to see it here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map((report) => (
              <div
                key={report._id}
                className={`rounded-lg border p-6 hover:shadow-lg transition-all duration-200 ${
                  isDarkMode 
                    ? 'bg-gray-800 border-gray-700 hover:border-gray-600'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                {/* Report Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className={`font-semibold text-lg mb-1 ${
                      isDarkMode ? 'text-white' : 'text-gray-900'
                    }`}>
                      {report.title}
                    </h3>
                    <p className={`text-sm ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-600'
                    }`}>
                      {report.companyName}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    report.status === 'completed'
                      ? isDarkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-600'
                      : report.status === 'active'
                      ? isDarkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-600'
                      : isDarkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {report.status}
                  </span>
                </div>

                {/* Report Meta */}
                <div className={`space-y-2 mb-4 text-sm ${
                  isDarkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  <div className="flex items-center gap-2">
                    <FiCalendar className="w-4 h-4" />
                    {new Date(report.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <FiMessageSquare className="w-4 h-4" />
                    {report.chatHistory?.length || 0} messages
                  </div>
                  <div className="flex items-center gap-2">
                    <FiTag className="w-4 h-4" />
                    {report.analysisType}
                  </div>
                </div>

                {/* Summary */}
                {report.summary && (
                  <p className={`text-sm mb-4 line-clamp-3 ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {report.summary}
                  </p>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => viewReport(report)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                      isDarkMode 
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <FiEye className="w-3 h-3" />
                    View
                  </button>
                  <button
                    onClick={() => downloadReportPDF(report)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                      isDarkMode 
                        ? 'bg-purple-600 hover:bg-purple-700 text-white'
                        : 'bg-purple-600 hover:bg-purple-700 text-white'
                    }`}
                  >
                    <FiDownload className="w-3 h-3" />
                    PDF
                  </button>
                  <button
                    onClick={() => deleteReport(report._id)}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium transition-colors ${
                      isDarkMode 
                        ? 'bg-red-600 hover:bg-red-700 text-white'
                        : 'bg-red-600 hover:bg-red-700 text-white'
                    }`}
                  >
                    <FiTrash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Detail Modal */}
      {showReportModal && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`max-w-4xl w-full max-h-[90vh] overflow-hidden rounded-lg ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}>
            {/* Modal Header */}
            <div className={`border-b px-6 py-4 ${
              isDarkMode ? 'border-gray-700' : 'border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className={`text-xl font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    {selectedReport.title}
                  </h2>
                  <p className={`text-sm ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {selectedReport.companyName} • {new Date(selectedReport.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => setShowReportModal(false)}
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="overflow-y-auto max-h-[calc(90vh-120px)] p-6">
              {/* Summary */}
              {selectedReport.summary && (
                <div className="mb-6">
                  <h3 className={`text-lg font-medium mb-2 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Summary
                  </h3>
                  <p className={`${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {selectedReport.summary}
                  </p>
                </div>
              )}

              {/* Chat History */}
              {selectedReport.chatHistory && selectedReport.chatHistory.length > 0 && (
                <div>
                  <h3 className={`text-lg font-medium mb-4 ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Chat History ({selectedReport.chatHistory.length} messages)
                  </h3>
                  <div className="space-y-4">
                    {selectedReport.chatHistory.map((message, index) => (
                      <div
                        key={`${selectedReport._id}-message-${index}-${message.role}`}
                        className={`p-4 rounded-lg ${
                          message.role === 'user'
                            ? isDarkMode ? 'bg-blue-900/20 border-l-4 border-blue-500' : 'bg-blue-50 border-l-4 border-blue-500'
                            : isDarkMode ? 'bg-gray-700/50 border-l-4 border-gray-500' : 'bg-gray-50 border-l-4 border-gray-400'
                        }`}
                      >
                        <div className={`text-sm font-medium mb-1 ${
                          isDarkMode ? 'text-gray-300' : 'text-gray-600'
                        }`}>
                          {message.role === 'user' ? 'User' : 'AI Assistant'}
                          {message.timestamp && (
                            <span className="ml-2 text-xs opacity-75">
                              {new Date(message.timestamp).toLocaleString()}
                            </span>
                          )}
                        </div>
                        <div className={`${
                          isDarkMode ? 'text-gray-200' : 'text-gray-800'
                        }`}>
                          {message.content}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsView;