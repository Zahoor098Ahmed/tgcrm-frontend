import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSend, FiUser, FiPlus, FiTrash2, FiDownload, FiCopy, FiMessageSquare, FiEdit3, FiMoreVertical, FiRefreshCw, FiSettings, FiMessageCircle, FiSave, FiFileText, FiTable, FiSearch } from 'react-icons/fi';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const ImprovementReport = ({ isDarkMode }) => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your AI assistant powered by Google Gemini AI. I can help you with a wide variety of tasks including:\n\n• **Programming & Development** - Code review, debugging, explanations\n• **Writing & Content** - Essays, emails, creative writing\n• **Analysis & Research** - Data analysis, research assistance\n• **Problem Solving** - Math, logic, troubleshooting\n• **Learning & Education** - Explanations, tutoring, study help\n\nWhat would you like to work on today?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [conversations, setConversations] = useState([
    { id: 1, title: 'Chat App', messages: [], createdAt: new Date() }
  ]);
  const [activeConversation, setActiveConversation] = useState(1);
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [savedReports, setSavedReports] = useState([]);
  const [showReportsTable, setShowReportsTable] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentReportId, setCurrentReportId] = useState(null);
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true);
  const [companyName, setCompanyName] = useState('');
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [tempCompanyName, setTempCompanyName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveCompanyName, setSaveCompanyName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredReports, setFilteredReports] = useState([]);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [inputMessage]);

  // Auto-save chat to MongoDB
  const autoSaveChat = async (updatedMessages) => {
    if (!autoSaveEnabled || updatedMessages.length <= 1) return;
    
    try {
      const chatHistory = updatedMessages.map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content,
        timestamp: msg.timestamp
      }));
      
      if (currentReportId) {
        // Update existing report
        const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports/${currentReportId}/chat`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: chatHistory[chatHistory.length - 1]
          })
        });
        
        if (!response.ok) {
          console.warn('Failed to update existing report');
        }
      } else {
        // Create new report - always save chat history
        const currentCompanyName = companyName || 'Pending Company Name';
        const reportTitle = `${currentCompanyName} - Auto-saved Chat - ${new Date().toLocaleDateString()}`;
        const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/save-report`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            title: reportTitle,
            companyName: currentCompanyName,
            chatHistory: chatHistory,
            summary: `Auto-saved chat conversation with ${updatedMessages.length} messages for ${currentCompanyName}`,
            analysisType: 'general',
            tags: ['auto-saved', 'chat', currentCompanyName.toLowerCase()],
            priority: 'medium'
          })
        });
        
        if (!response.ok) {
          console.warn('Failed to save report:', response.status);
          return;
        }
        
        const data = await response.json();
        if (data.success) {
          setCurrentReportId(data.report._id);
          setSavedReports(prev => {
            const existing = prev.find(r => r._id === data.report._id);
            if (existing) {
              return prev.map(r => r._id === data.report._id ? data.report : r);
            }
            return [data.report, ...prev];
          });
        }
      }
    } catch (error) {
      console.error('Auto-save failed:', error);
    }
  };

  // Load latest chat from MongoDB
  const loadLatestChat = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports?limit=1&sortBy=updatedAt&sortOrder=desc`);
      
      if (!response.ok) {
        console.warn('Failed to load latest chat:', response.status);
        return;
      }
      
      const data = await response.json();
      
      if (data.success && data.reports && data.reports.length > 0) {
        const latestReport = data.reports[0];
        if (latestReport.chatHistory && latestReport.chatHistory.length > 0) {
          // Convert MongoDB chat history to proper message format
          const messagesWithCorrectFormat = latestReport.chatHistory.map((msg, index) => ({
            id: index + 1,
            type: msg.role === 'user' ? 'user' : 'ai',
            content: msg.content,
            timestamp: typeof msg.timestamp === 'string' ? new Date(msg.timestamp) : msg.timestamp || new Date()
          }));
          setMessages(messagesWithCorrectFormat);
          setCurrentReportId(latestReport._id);
          setCompanyName(latestReport.companyName || '');
          
          // Also save to localStorage for backup
          localStorage.setItem('currentChatId', latestReport._id);
          localStorage.setItem('currentChatMessages', JSON.stringify(messagesWithCorrectFormat));
          localStorage.setItem('currentCompanyName', latestReport.companyName || '');
        }
      }
    } catch (error) {
      console.error('Failed to load latest chat:', error);
      // Fallback to localStorage if MongoDB fails
      const savedChatId = localStorage.getItem('currentChatId');
      const savedMessages = localStorage.getItem('currentChatMessages');
      const savedCompanyName = localStorage.getItem('currentCompanyName');
      
      if (savedChatId && savedMessages) {
        try {
          const parsedMessages = JSON.parse(savedMessages);
          // Convert string timestamps back to Date objects and ensure correct format
          const messagesWithCorrectFormat = parsedMessages.map((msg, index) => ({
            id: msg.id || index + 1,
            type: msg.type || (msg.role === 'user' ? 'user' : 'ai'),
            content: msg.content,
            timestamp: typeof msg.timestamp === 'string' ? new Date(msg.timestamp) : msg.timestamp || new Date()
          }));
          setMessages(messagesWithCorrectFormat);
          setCurrentReportId(savedChatId);
          setCompanyName(savedCompanyName || '');
        } catch (parseError) {
          console.error('Failed to parse saved messages:', parseError);
        }
      }
    }
  };

  // Load chat from MongoDB or localStorage on component mount
  useEffect(() => {
    loadLatestChat();
  }, []);

  // Save to localStorage whenever messages change
  useEffect(() => {
    if (messages.length > 1) { // Only save if there are actual messages beyond the initial AI message
      localStorage.setItem('currentChatMessages', JSON.stringify(messages));
      if (currentReportId) {
        localStorage.setItem('currentChatId', currentReportId);
      }
      if (companyName) {
        localStorage.setItem('currentCompanyName', companyName);
      }
    }
  }, [messages, currentReportId, companyName]);

  // Legacy localStorage loading (keeping for backward compatibility)
  const loadFromLocalStorage = () => {
    const savedChatId = localStorage.getItem('currentChatId');
    const savedMessages = localStorage.getItem('currentChatMessages');
    const savedCompanyName = localStorage.getItem('currentCompanyName');
    
    if (savedChatId && savedMessages) {
      try {
        const parsedMessages = JSON.parse(savedMessages);
        // Convert string timestamps back to Date objects and ensure correct format
        const messagesWithCorrectFormat = parsedMessages.map((msg, index) => ({
          id: msg.id || index + 1,
          type: msg.type || (msg.role === 'user' ? 'user' : 'ai'),
          content: msg.content,
          timestamp: typeof msg.timestamp === 'string' ? new Date(msg.timestamp) : msg.timestamp || new Date()
        }));
        setCurrentReportId(savedChatId);
        setMessages(messagesWithCorrectFormat);
        setCompanyName(savedCompanyName || '');
      } catch (error) {
        console.error('Failed to load saved chat:', error);
      }
    }
  };

  // Send message to AI
  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    const updatedMessagesWithUser = [...messages, userMessage];
    setMessages(updatedMessagesWithUser);
    setInputMessage('');
    setIsLoading(true);
    setIsTyping(true);
    
    // Auto-save after user message
    autoSaveChat(updatedMessagesWithUser);

    try {
      // Prepare form data for file uploads
      const formData = new FormData();
      formData.append('message', inputMessage.trim());
      formData.append('websiteUrl', '');
      formData.append('conversationHistory', JSON.stringify(messages.map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }))));
      
      // Add files to form data
      selectedFiles.forEach((file, index) => {
        formData.append('files', file);
      });
      
      // Call the improvement API endpoint
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/analyze`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.content) {
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: data.content,
          timestamp: new Date(),
          model: data.context?.metadata?.model || 'Gemini AI',
          tokensUsed: data.context?.metadata?.tokensUsed || 0,
          isReport: data.isReport || false,
          filesProcessed: selectedFiles.length
        };
        const updatedMessagesWithAI = [...updatedMessagesWithUser, aiMessage];
        setMessages(updatedMessagesWithAI);
        
        // Clear selected files after successful send
        setSelectedFiles([]);
        
        // Auto-save after AI response
        autoSaveChat(updatedMessagesWithAI);
      } else {
        throw new Error(data.error || 'Failed to get AI response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      let errorContent = 'I apologize, but I\'m having trouble processing your request right now. Please try again in a moment.';
      if (error.message.includes('Failed to fetch')) {
        errorContent = 'Cannot connect to server. Please ensure the backend is running.';
      } else if (error.message.includes('JSON')) {
        errorContent = 'Server returned invalid response. Please try again.';
      }
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: errorContent,
        timestamp: new Date(),
        isError: true
      };
      const updatedMessagesWithError = [...updatedMessagesWithUser, errorMessage];
      setMessages(updatedMessagesWithError);
      
      // Auto-save after error message
      autoSaveChat(updatedMessagesWithError);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // File handling functions
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Check if company name is set before sending message
  const handleSendMessage = () => {
    if (!companyName.trim() && messages.length <= 1) {
      setShowCompanyModal(true);
      return;
    }
    sendMessage();
  };

  // Handle company name submission
  const handleCompanySubmit = async () => {
    if (tempCompanyName.trim()) {
      const newCompanyName = tempCompanyName.trim();
      setCompanyName(newCompanyName);
      setShowCompanyModal(false);
      setTempCompanyName('');
      
      // Update current conversation with company name
      setConversations(prev => 
        prev.map(conv => 
          conv.id === activeConversation 
            ? { ...conv, companyName: newCompanyName }
            : conv
        )
      );
      
      // Update existing report with company name if there's a current report
      if (currentReportId && messages.length > 1) {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports/${currentReportId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              companyName: newCompanyName,
              title: `${newCompanyName} - Auto-saved Chat - ${new Date().toLocaleDateString()}`
            })
          });
          
          if (response.ok) {
            // Update the saved reports list
            setSavedReports(prev => 
              prev.map(report => 
                report._id === currentReportId 
                  ? { ...report, companyName: newCompanyName, title: `${newCompanyName} - Auto-saved Chat - ${new Date().toLocaleDateString()}` }
                  : report
              )
            );
          }
        } catch (error) {
          console.error('Failed to update report with company name:', error);
        }
      }
      
      // Send the message after setting company name
      setTimeout(() => sendMessage(), 100);
    }
  };

  // Handle company modal key press
  const handleCompanyKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCompanySubmit();
    }
  };

  // Create new conversation
  const createNewConversation = () => {
    // Clear current auto-saved state
    setCurrentReportId(null);
    setCompanyName('');
    localStorage.removeItem('currentChatId');
    localStorage.removeItem('currentChatMessages');
    localStorage.removeItem('currentCompanyName');
    
    // Show company modal for new chat
    setTempCompanyName('');
    setShowCompanyModal(true);
    
    const newConversation = {
      id: Date.now(),
      title: 'Chat App',
      messages: [],
      createdAt: new Date()
    };
    setConversations(prev => [newConversation, ...prev]);
    setActiveConversation(newConversation.id);
    setMessages([{
      id: 1,
      type: 'ai',
      content: 'Hello! I\'m your Gemini AI assistant. How can I help you today?',
      timestamp: new Date()
    }]);
  };

  // Switch to a conversation
  const switchToConversation = (conversationId) => {
    const conversation = conversations.find(conv => conv.id === conversationId);
    if (conversation) {
      setActiveConversation(conversationId);
      setMessages(conversation.messages.length > 0 ? conversation.messages : [
        {
          id: 1,
          type: 'ai',
          content: 'Hello! I\'m your Gemini AI assistant. How can I help you today?',
          timestamp: new Date()
        }
      ]);
      setCurrentReportId(typeof conversationId === 'string' ? conversationId : null);
      setCompanyName(conversation.companyName || '');
      
      // Update localStorage
      if (typeof conversationId === 'string') {
        localStorage.setItem('currentChatId', conversationId);
        localStorage.setItem('currentChatMessages', JSON.stringify(conversation.messages));
        localStorage.setItem('currentCompanyName', conversation.companyName || '');
      }
    }
  };

  // Delete conversation
  const deleteConversation = (conversationId) => {
    if (conversations.length <= 1) return;
    
    setConversations(prev => prev.filter(conv => conv.id !== conversationId));
    
    if (activeConversation === conversationId) {
      const remainingConversations = conversations.filter(conv => conv.id !== conversationId);
      setActiveConversation(remainingConversations[0].id);
      setMessages(remainingConversations[0].messages);
    }
  };

  // Copy message to clipboard
  const copyMessage = (content) => {
    navigator.clipboard.writeText(content);
  };

  // Show save modal
  const saveAsReport = () => {
    if (messages.length <= 1 || isSaving) return;
    setSaveCompanyName(companyName || '');
    setShowSaveModal(true);
  };

  // Handle save modal submission
  const handleSaveReport = async () => {
    if (!saveCompanyName.trim()) {
      alert('Please enter a company name');
      return;
    }
    
    setIsSaving(true);
    setShowSaveModal(false);
    try {
      // Generate automatic chat title based on first user message or timestamp
      const firstUserMessage = messages.find(msg => msg.type === 'user');
      const chatTitle = firstUserMessage 
        ? firstUserMessage.content.substring(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '')
        : `Chat - ${new Date().toLocaleDateString()}`;
      
      const currentCompany = saveCompanyName.trim();
      const reportTitle = `${currentCompany} - ${chatTitle}`;
      
      const chatHistory = messages.map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content,
        timestamp: msg.timestamp
      }));
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/save-report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: reportTitle,
          companyName: currentCompany,
          chatHistory: chatHistory,
          summary: `Chat conversation with ${messages.length} messages for ${currentCompany}`,
          analysisType: 'general',
          tags: ['chat', 'ai-conversation', currentCompany.toLowerCase()],
          priority: 'medium'
        })
      });
      
      const data = await response.json();
      if (data.success) {
        setSavedReports(prev => [data.report, ...prev]);
        // Show success notification briefly
        const notification = document.createElement('div');
        notification.innerHTML = '✅ Chat saved successfully!';
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #10b981;
          color: white;
          padding: 12px 20px;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          z-index: 9999;
          font-weight: 500;
          animation: slideIn 0.3s ease-out;
        `;
        document.body.appendChild(notification);
        
        // Auto remove notification after 3 seconds
        setTimeout(() => {
          notification.style.animation = 'slideOut 0.3s ease-in';
          setTimeout(() => document.body.removeChild(notification), 300);
        }, 3000);
      } else {
        throw new Error(data.error || 'Failed to save report');
      }
    } catch (error) {
      console.error('Error saving report:', error);
      // Show error notification
      const notification = document.createElement('div');
      notification.innerHTML = '❌ Failed to save chat';
      notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 9999;
        font-weight: 500;
      `;
      document.body.appendChild(notification);
      setTimeout(() => document.body.removeChild(notification), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  // Download conversation as PDF
  const downloadAsPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    const margin = 20;
    let yPosition = margin;
    
    // Title
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text('AI Chat Conversation Report', margin, yPosition);
    yPosition += 15;
    
    // Date
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, yPosition);
    yPosition += 20;
    
    // Messages
    messages.forEach((message, index) => {
      if (yPosition > 250) {
        doc.addPage();
        yPosition = margin;
      }
      
      // Message header
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      const sender = message.type === 'user' ? 'User' : 'AI Assistant';
      doc.text(`${sender}:`, margin, yPosition);
      yPosition += 8;
      
      // Message content
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const lines = doc.splitTextToSize(message.content, pageWidth - 2 * margin);
      doc.text(lines, margin, yPosition);
      yPosition += lines.length * 5 + 10;
      
      // Timestamp
      doc.setFontSize(8);
      doc.setTextColor(128);
      doc.text(`${new Date(message.timestamp).toLocaleString()}`, margin, yPosition);
      doc.setTextColor(0);
      yPosition += 15;
    });
    
    doc.save(`chat-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Load saved reports and populate conversations
  useEffect(() => {
    const loadSavedReports = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports?limit=10000`);
        
        if (!response.ok) {
          console.warn('Failed to load reports:', response.status);
          return;
        }
        
        const data = await response.json();
        if (data.success) {
          setSavedReports(data.reports);
          setFilteredReports(data.reports);
          
          // Convert saved reports to conversations for sidebar
          const conversationsFromReports = data.reports
            .filter(report => report.chatHistory && report.chatHistory.length > 0)
            .map(report => ({
              id: report._id,
              title: report.title.length > 30 ? report.title.substring(0, 30) + '...' : report.title,
              companyName: report.companyName,
              messages: report.chatHistory.map(msg => ({
                id: Date.now() + Math.random(),
                type: msg.role === 'user' ? 'user' : 'ai',
                content: msg.content,
                timestamp: new Date(msg.timestamp)
              })),
              createdAt: new Date(report.createdAt)
            }));
          
          // Add default "Chat App" if no conversations exist
          if (conversationsFromReports.length === 0) {
            setConversations([{ id: 1, title: 'Chat App', messages: [], createdAt: new Date() }]);
          } else {
            setConversations(conversationsFromReports);
            // Set the most recent conversation as active if no current report is loaded
            if (!currentReportId && conversationsFromReports.length > 0) {
              const latestConversation = conversationsFromReports[0];
              setActiveConversation(latestConversation.id);
            }
          }
        }
      } catch (error) {
        console.error('Error loading reports:', error);
        // Silently fail for reports loading - this is not critical for chat functionality
      }
    };
    loadSavedReports();
  }, [currentReportId]);

  // Filter reports based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredReports(savedReports);
    } else {
      const filtered = savedReports.filter(report => 
        report.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.analysisType?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredReports(filtered);
    }
  }, [searchQuery, savedReports]);

  // Delete saved report
  const deleteReport = async (reportId) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE}/api/improvement/reports/${reportId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (data.success) {
        setSavedReports(prev => prev.filter(report => report._id !== reportId));
      }
    } catch (error) {
      console.error('Error deleting report:', error);
    }
  };

  // Format message content with basic markdown support
  const formatMessage = (content) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm">$1</code>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden border-r ${
        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
      }`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className={`p-4 border-b ${
            isDarkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <button
              onClick={createNewConversation}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
                isDarkMode 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <FiPlus className="w-4 h-4" />
              New Chat
            </button>
          </div>

          {/* Search Input */}
          <div className={`p-3 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className="relative">
              <FiSearch className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-lg text-sm transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-500' 
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500 focus:border-blue-500'
                } border focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              />
            </div>
          </div>

          {/* Conversations List */}
          <div className="flex-1 overflow-y-auto p-2">
            {conversations
              .filter(conversation => {
                if (!searchQuery.trim()) return true;
                const query = searchQuery.toLowerCase();
                return (
                  conversation.title?.toLowerCase().includes(query) ||
                  conversation.companyName?.toLowerCase().includes(query)
                );
              })
              .map((conversation) => (
              <div
                key={conversation.id}
                className={`group flex items-center justify-between p-3 mb-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  activeConversation === conversation.id
                    ? isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
                    : isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
                onClick={() => switchToConversation(conversation.id)}
              >
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <FiMessageSquare className={`w-4 h-4 flex-shrink-0 ${
                      isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                    <span className={`truncate text-sm font-medium ${
                      isDarkMode ? 'text-gray-200' : 'text-gray-700'
                    }`}>
                      {conversation.title}
                    </span>
                  </div>
                  {conversation.companyName && (
                    <div className="ml-7">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        isDarkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-600'
                      }`}>
                        {conversation.companyName}
                      </span>
                    </div>
                  )}
                </div>
                {conversations.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(conversation.id);
                    }}
                    className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-all duration-200 ${
                      isDarkMode ? 'hover:bg-gray-600 text-gray-400' : 'hover:bg-gray-200 text-gray-500'
                    }`}
                  >
                    <FiTrash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Chat Header */}
        <div className={`flex items-center justify-between p-4 border-b ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'
              }`}
            >
              <FiMessageSquare className="w-5 h-5" />
            </button>
            <div className="flex-1">
              <div className="flex items-center gap-4">
                <div>
                  <h1 className={`text-lg font-semibold ${
                    isDarkMode ? 'text-white' : 'text-gray-900'
                  }`}>
                    Gemini AI Chat Assistant
                  </h1>
                  <p className={`text-sm ${
                    isDarkMode ? 'text-gray-400' : 'text-gray-500'
                  }`}>
                    {companyName ? `Company: ${companyName}` : 'Powered by Google Gemini AI'}
                  </p>
                </div>
                

              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* Save Report Button */}
            <button
              onClick={saveAsReport}
              disabled={messages.length <= 1 || isSaving}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                messages.length <= 1 || isSaving
                  ? isDarkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : isDarkMode ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              <FiSave className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save Report'}
            </button>
            

            
            {isTyping && (
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs ${
                isDarkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-600'
              }`}>
                <div className="flex gap-1">
                  {[0, 150, 300].map((delay) => (
                    <div 
                      key={`typing-dot-${delay}`} 
                      className="w-1 h-1 bg-current rounded-full animate-bounce" 
                      style={{ animationDelay: `${delay}ms` }}
                    ></div>
                  ))}
                </div>
                AI is typing...
              </div>
            )}
          </div>
        </div>

        {/* Reports Table */}
        {showReportsTable && (
          <div className={`border-b p-4 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Saved Reports ({savedReports.length})
              </h2>
              <button
                onClick={() => setShowReportsTable(false)}
                className={`p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}
              >
                ×
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className={`w-full text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                <thead>
                  <tr className={`border-b ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}>
                    <th className="text-left py-2 px-3">Title</th>
                    <th className="text-left py-2 px-3">Company</th>
                    <th className="text-left py-2 px-3">Date</th>
                    <th className="text-left py-2 px-3">Messages</th>
                    <th className="text-left py-2 px-3">Type</th>
                    <th className="text-left py-2 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {savedReports.length === 0 ? (
                    <tr>
                      <td colSpan="6" className={`text-center py-8 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>
                        No saved reports yet. Start a conversation and save it as a report!
                      </td>
                    </tr>
                  ) : (
                    savedReports.map((report) => (
                      <tr key={report._id} className={`border-b hover:bg-opacity-50 ${isDarkMode ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <td className="py-3 px-3 font-medium">{report.title}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${isDarkMode ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-600'}`}>
                            {report.companyName || 'Unknown'}
                          </span>
                        </td>
                        <td className="py-3 px-3">{new Date(report.createdAt).toLocaleDateString()}</td>
                        <td className="py-3 px-3">{report.chatHistory?.length || 0}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-1 rounded-full text-xs ${isDarkMode ? 'bg-blue-900/30 text-blue-300' : 'bg-blue-100 text-blue-600'}`}>
                            {report.analysisType || 'Chat'}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                const doc = new jsPDF('p', 'mm', 'a4');
                                const pageWidth = doc.internal.pageSize.width;
                                const pageHeight = doc.internal.pageSize.height;
                                const margin = 15;
                                const maxWidth = pageWidth - 2 * margin;
                                let yPosition = margin;
                                
                                // Header
                                doc.setFontSize(18);
                                doc.setFont('helvetica', 'bold');
                                const titleLines = doc.splitTextToSize(report.title, maxWidth);
                                doc.text(titleLines, margin, yPosition);
                                yPosition += titleLines.length * 7 + 5;
                                
                                // Company info
                                doc.setFontSize(12);
                                doc.setFont('helvetica', 'normal');
                                doc.text(`Company: ${report.companyName || 'N/A'}`, margin, yPosition);
                                yPosition += 7;
                                doc.text(`Generated: ${new Date(report.createdAt).toLocaleString()}`, margin, yPosition);
                                yPosition += 7;
                                doc.text(`Messages: ${report.chatHistory?.length || 0}`, margin, yPosition);
                                yPosition += 15;
                                
                                // Separator line
                                doc.setLineWidth(0.5);
                                doc.line(margin, yPosition, pageWidth - margin, yPosition);
                                yPosition += 10;
                                
                                if (report.chatHistory && report.chatHistory.length > 0) {
                                  report.chatHistory.forEach((message, index) => {
                                    // Check if we need a new page
                                    if (yPosition > pageHeight - 40) {
                                      doc.addPage();
                                      yPosition = margin;
                                    }
                                    
                                    // Message header
                                    doc.setFontSize(11);
                                    doc.setFont('helvetica', 'bold');
                                    const sender = message.role === 'user' ? '👤 User' : '🤖 AI Assistant';
                                    const timestamp = message.timestamp ? new Date(message.timestamp).toLocaleTimeString() : '';
                                    doc.text(`${sender} ${timestamp}`, margin, yPosition);
                                    yPosition += 8;
                                    
                                    // Message content
                                    doc.setFontSize(10);
                                    doc.setFont('helvetica', 'normal');
                                    
                                    // Clean and format message content
                                    let content = message.content || '';
                                    // Remove HTML tags if any
                                    content = content.replace(/<[^>]*>/g, '');
                                    // Handle bullet points
                                    content = content.replace(/•/g, '• ');
                                    
                                    const contentLines = doc.splitTextToSize(content, maxWidth - 5);
                                    
                                    // Check if content fits on current page
                                    if (yPosition + contentLines.length * 4 > pageHeight - 20) {
                                      doc.addPage();
                                      yPosition = margin;
                                    }
                                    
                                    doc.text(contentLines, margin + 5, yPosition);
                                    yPosition += contentLines.length * 4 + 10;
                                    
                                    // Add separator between messages
                                    if (index < report.chatHistory.length - 1) {
                                      doc.setLineWidth(0.2);
                                      doc.setDrawColor(200, 200, 200);
                                      doc.line(margin + 10, yPosition, pageWidth - margin - 10, yPosition);
                                      yPosition += 8;
                                    }
                                  });
                                }
                                
                                // Footer on last page
                                const totalPages = doc.internal.getNumberOfPages();
                                for (let i = 1; i <= totalPages; i++) {
                                  doc.setPage(i);
                                  doc.setFontSize(8);
                                  doc.setFont('helvetica', 'normal');
                                  doc.setTextColor(128, 128, 128);
                                  doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 10);
                                }
                                
                                const fileName = `${report.title.replace(/[^a-z0-9\s]/gi, '').replace(/\s+/g, '_').toLowerCase()}.pdf`;
                                doc.save(fileName);
                              }}
                              className={`p-1 rounded transition-colors ${isDarkMode ? 'hover:bg-gray-600 text-purple-400' : 'hover:bg-purple-100 text-purple-600'}`}
                              title="Download PDF"
                            >
                              <FiDownload className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => deleteReport(report._id)}
                              className={`p-1 rounded transition-colors ${isDarkMode ? 'hover:bg-gray-600 text-red-400' : 'hover:bg-red-100 text-red-600'}`}
                              title="Delete Report"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Messages Container - Scrollable */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {message.type === 'ai' && (
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isDarkMode ? 'bg-blue-600' : 'bg-blue-500'
                  }`}>
                    <FiMessageCircle className="w-4 h-4 text-white" />
                  </div>
                )}
                
                <div className={`max-w-3xl`}>
                  <div className={`group relative px-4 py-3 rounded-2xl ${
                    message.type === 'user'
                      ? isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                      : message.isError
                      ? isDarkMode ? 'bg-red-900/30 border border-red-700/50 text-red-300' : 'bg-red-50 border border-red-200 text-red-700'
                      : isDarkMode ? 'bg-gray-700 text-gray-100' : 'bg-white border border-gray-200 text-gray-900'
                  }`}>
                    <div 
                      className="prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                    />
                    
                    {/* Message Actions */}
                    <div className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity ${
                      message.type === 'user' ? 'text-blue-200' : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      <button
                        onClick={() => copyMessage(message.content)}
                        className="p-1 rounded hover:bg-black/10 transition-colors"
                        title="Copy message"
                      >
                        <FiCopy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  
                  {/* Message Metadata */}
                  <div className={`flex items-center gap-2 mt-1 text-xs ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  } ${
                    isDarkMode ? 'text-gray-500' : 'text-gray-400'
                  }`}>
                    <span>{message.timestamp && typeof message.timestamp.toLocaleTimeString === 'function' 
                      ? message.timestamp.toLocaleTimeString() 
                      : new Date(message.timestamp || Date.now()).toLocaleTimeString()}</span>
                    {message.model && (
                      <span>• {message.model}</span>
                    )}
                    {message.tokensUsed && (
                      <span>• {message.tokensUsed} tokens</span>
                    )}
                  </div>
                </div>
                
                {message.type === 'user' && (
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isDarkMode ? 'bg-gray-600' : 'bg-gray-400'
                  }`}>
                    <FiUser className="w-4 h-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className={`border-t p-4 flex-shrink-0 ${
          isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="max-w-4xl mx-auto">
            {/* File Preview Area */}
            {selectedFiles.length > 0 && (
              <div className={`mb-3 p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <FiFileText className="w-4 h-4" />
                  <span className={`text-sm font-medium ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Selected Files ({selectedFiles.length})
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedFiles.map((file, index) => (
                    <div key={`${file.name}-${file.size}-${index}`} className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${
                      isDarkMode ? 'bg-gray-600 border-gray-500 text-gray-200' : 'bg-white border-gray-300 text-gray-700'
                    }`}>
                      <span className="text-sm truncate max-w-32">{file.name}</span>
                      <span className={`text-xs ${
                        isDarkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        ({formatFileSize(file.size)})
                      </span>
                      <button
                        onClick={() => removeFile(index)}
                        className={`p-1 rounded hover:bg-red-100 transition-colors ${
                          isDarkMode ? 'text-red-400 hover:bg-red-900/30' : 'text-red-500 hover:bg-red-100'
                        }`}
                      >
                        <FiTrash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div 
              className={`relative flex items-end gap-3 p-3 rounded-2xl border transition-colors ${
                isDragOver 
                  ? isDarkMode ? 'bg-blue-900/20 border-blue-500' : 'bg-blue-50 border-blue-300'
                  : isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
              }`}
              onDragOver={handleDragOver}
               onDragLeave={handleDragLeave}
               onDrop={handleDrop}
             >
               {/* Drag and Drop Overlay */}
               {isDragOver && (
                 <div className="absolute inset-0 flex items-center justify-center bg-blue-500/10 rounded-2xl border-2 border-dashed border-blue-500 z-10">
                   <div className={`text-center ${
                     isDarkMode ? 'text-blue-300' : 'text-blue-600'
                   }`}>
                     <FiFileText className="w-8 h-8 mx-auto mb-2" />
                     <p className="text-sm font-medium">Drop files here to upload</p>
                   </div>
                 </div>
               )}
               
               <textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message here or drag & drop files... (Press Enter to send, Shift+Enter for new line)"
                className={`flex-1 resize-none bg-transparent border-none outline-none text-sm max-h-32 ${
                  isDarkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'
                }`}
                rows={1}
                disabled={isLoading}
              />
              {/* File Upload Button */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  isDarkMode ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' : 'bg-gray-200 hover:bg-gray-300 text-gray-600'
                }`}
                title="Upload files"
              >
                <FiFileText className="w-4 h-4" />
              </button>
              
              {/* Send Button */}
              <button
                onClick={handleSendMessage}
                disabled={(!inputMessage.trim() && selectedFiles.length === 0) || isLoading}
                className={`p-2 rounded-xl transition-all duration-200 ${
                  (!inputMessage.trim() && selectedFiles.length === 0) || isLoading
                    ? isDarkMode ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isLoading ? (
                  <FiRefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <FiSend className="w-4 h-4" />
                )}
              </button>
              
              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
            
            {/* Input Footer */}
            <div className={`flex items-center justify-between mt-2 text-xs ${
              isDarkMode ? 'text-gray-500' : 'text-gray-400'
            }`}>
              <div className="flex items-center gap-4">
                <span>AI can make mistakes. Please verify important information.</span>
                <span>• Supports: Images, PDFs, Documents</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{inputMessage.length}/4000</span>
                {selectedFiles.length > 0 && (
                  <span>• {selectedFiles.length} file(s) selected</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Company Name Modal */}
      {showCompanyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`bg-white rounded-lg p-6 w-96 max-w-md mx-4 ${
            isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
          }`}>
            <h3 className="text-lg font-semibold mb-4">
              Enter Company Name
            </h3>
            <p className={`text-sm mb-4 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Please enter the company name to save your chat conversation under.
            </p>
            <input
              type="text"
              value={tempCompanyName}
              onChange={(e) => setTempCompanyName(e.target.value)}
              onKeyPress={handleCompanyKeyPress}
              placeholder="Enter company name..."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              autoFocus
            />
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCompanyModal(false);
                  setTempCompanyName('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleCompanySubmit}
                disabled={!tempCompanyName.trim()}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  !tempCompanyName.trim()
                    ? isDarkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save Report Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`max-w-md w-full mx-4 p-6 rounded-lg shadow-xl ${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          }`}>
            <h3 className="text-lg font-semibold mb-4">
              Save Report
            </h3>
            <p className={`text-sm mb-4 ${
              isDarkMode ? 'text-gray-300' : 'text-gray-600'
            }`}>
              Enter the company name for this report.
            </p>
            <input
              type="text"
              value={saveCompanyName}
              onChange={(e) => setSaveCompanyName(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSaveReport();
                }
              }}
              placeholder="Enter company name..."
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              autoFocus
            />
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowSaveModal(false);
                  setSaveCompanyName('');
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                    : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveReport}
                disabled={!saveCompanyName.trim() || isSaving}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  !saveCompanyName.trim() || isSaving
                    ? isDarkMode ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    : 'bg-green-600 hover:bg-green-700 text-white'
                }`}
              >
                {isSaving ? 'Saving...' : 'Save Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImprovementReport;