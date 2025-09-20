import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard.jsx';
import AddCompany from './pages/AddCompany.jsx';
import AddIndividual from './pages/AddIndividual.jsx';
import AddProject from './pages/AddProject.jsx';
// import Settings from './pages/Settings.jsx';
import Login from './pages/Login.jsx';
import AddTeam from './pages/AddEmployee.jsx';
import EditEmployee from './pages/EditEmployee.jsx';
import EditCompany from './pages/EditCompany.jsx';
import EditIndividual from './pages/EditIndividual.jsx';
import EditProject from './pages/EditProject.jsx';
import AddScraperData from './pages/AddScraperData.jsx';
import ViewScraper from './pages/ViewScraper.jsx';
import LeadManagement from './pages/LeadManagement.jsx';
import ImprovementReport from './pages/ImprovementReport.jsx';
import ReportsView from './pages/ReportsView.jsx';


import { NavButton, ThemeToggle } from './components/Components.jsx';
import { FiHome, FiSettings, FiUsers, FiServer, FiFolder, FiPlusCircle, FiLogOut, FiSun, FiMoon, FiBell, FiUser, FiMenu, FiUserPlus, FiChevronDown, FiChevronRight, FiUserCheck, FiFileText, FiSearch, FiDatabase, FiMessageSquare } from 'react-icons/fi';

// Main App Layout Component
function AppLayout() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [activeTable, setActiveTable] = useState('analytics');
  const navigate = useNavigate();

  // Check if user is already authenticated on component mount
  useEffect(() => {
    const authToken = localStorage.getItem('authToken');
    if (authToken) {
      setIsAuthenticated(true);
    }
  }, []);

  // Sidebar categories configuration
  const sidebarCategories = [
    {
      id: 'dashboard',
      title: 'Dashboard',
      icon: <FiHome className="h-5 w-5" />,
      path: '/dashboard'
    },
    {
      id: 'company',
      title: 'Company',
      icon: <FiServer className="h-5 w-5" />,
      subItems: [
        { id: 'company-table', title: 'View Companies', path: '/dashboard/companies' },
        { id: 'add-company', title: 'Add Company', path: '/add-company' }
      ]
    },
    {
      id: 'employee',
      title: 'Employee',
      icon: <FiUserCheck className="h-5 w-5" />,
      subItems: [
        { id: 'employee-table', title: 'View Employees', path: '/dashboard/employees' },
        { id: 'add-employee', title: 'Add Employee', path: '/add-employee' }
      ]
    },
    {
      id: 'individual',
      title: 'Individual',
      icon: <FiUsers className="h-5 w-5" />,
      subItems: [
        { id: 'individual-table', title: 'View Individuals', path: '/dashboard/individuals' },
        { id: 'add-individual', title: 'Add Individual', path: '/add-individual' }
      ]
    },
    {
      id: 'project',
      title: 'Project',
      icon: <FiFileText className="h-5 w-5" />,
      subItems: [
        { id: 'project-table', title: 'View Projects', path: '/dashboard/projects' },
        { id: 'add-project', title: 'Add Project', path: '/add-project' }
      ]
    },
    {
      id: 'scraper',
      title: 'Scraper Data',
      icon: <FiDatabase className="h-5 w-5" />,
      subItems: [
        { id: 'add-scraper-data', title: 'Add Scraper Data', path: '/add-scraper-data' },
        { id: 'view-scraper', title: 'View Scraper', path: '/view-scraper' }
      ]
    },
    {
      id: 'leads',
      title: 'Lead Management',
      icon: <FiUsers className="h-5 w-5" />,
      path: '/lead-management'
    },
    {
      id: 'improvement-report',
      title: 'Chat App',
      icon: <FiMessageSquare className="h-5 w-5" />,
      subItems: [
        { id: 'chat-report', title: 'Chat', path: '/improvement-report' },
        { id: 'view-reports', title: 'View Reports', path: '/reports-view' }
      ]
    },


  ];

  // Toggle category expansion
  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev => ({
      ...prev,
      [categoryId]: !prev[categoryId]
    }));
  };

  // Handle sidebar item click
  const handleSidebarItemClick = (item) => {
    navigate(item.path);
  };

  // Handle navigation with optional ID parameter
  const handleNavigation = (view, id = null) => {
    if (id) {
      navigate(`/${view.replace('edit', 'edit-').toLowerCase()}/${id}`);
    } else {
      navigate(`/${view}`);
    }
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    navigate('/login');
  };
  
  // Protected route component
  const ProtectedRoute = ({ children }) => {
    return isAuthenticated ? children : <Navigate to="/login" />;
  };

  if (!isAuthenticated) {
    return (
      <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-gray-900 to-indigo-950' : 'bg-gradient-to-br from-blue-50 to-indigo-100'} font-sans antialiased flex flex-col transition-colors duration-500`}>
        <div className="flex items-center justify-center min-h-screen p-6">
          <Login isDarkMode={isDarkMode} setIsAuthenticated={setIsAuthenticated} />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-gray-900 to-indigo-950' : 'bg-gradient-to-br from-blue-50 to-indigo-100'} font-sans antialiased flex flex-col transition-colors duration-500`}>
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <div className={`${sidebarOpen ? 'w-64' : 'w-16'} ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r transition-all duration-300 flex flex-col pb-32`}>
            {/* Sidebar Header */}
            <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} flex items-center justify-between`}>
              {sidebarOpen && (
                <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>TIME GLOBAL</h1>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'} transition-colors`}
              >
                <FiMenu className="h-5 w-5" />
              </button>
            </div>

            {/* Sidebar Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
              {sidebarCategories.map((category) => (
                <div key={category.id}>
                  {category.subItems ? (
                    <div>
                      <button
                        onClick={() => toggleCategory(category.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700'}`}
                      >
                        <div className="flex items-center">
                          {category.icon}
                          {sidebarOpen && <span className="ml-3">{category.title}</span>}
                        </div>
                        {sidebarOpen && (
                          expandedCategories[category.id] ? 
                            <FiChevronDown className="h-4 w-4" /> : 
                            <FiChevronRight className="h-4 w-4" />
                        )}
                      </button>
                      {expandedCategories[category.id] && sidebarOpen && (
                        <div className="ml-6 mt-2 space-y-1">
                          {category.subItems.map((subItem) => (
                            <button
                              key={subItem.id}
                              onClick={() => handleSidebarItemClick(subItem)}
                              className={`w-full text-left p-2 rounded-lg transition-colors ${
                                window.location.pathname === subItem.path
                                  ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700')
                                  : (isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-50 text-gray-600')
                              }`}
                            >
                              {subItem.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSidebarItemClick(category)}
                      className={`w-full flex items-center p-3 rounded-lg transition-colors ${
                        window.location.pathname === category.path
                          ? (isDarkMode ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700')
                          : (isDarkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700')
                      }`}
                    >
                      {category.icon}
                      {sidebarOpen && <span className="ml-3">{category.title}</span>}
                    </button>
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Top Header */}
            <header className={`${isDarkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-white text-gray-800 border-gray-200'} border-b px-6 py-4 flex items-center justify-between`}>
              <div className="flex items-center">
                <h1 className="text-2xl font-bold">
                  {window.location.pathname === '/dashboard' && 'Dashboard'}
                  {window.location.pathname === '/dashboard/companies' && 'Companies'}
                  {window.location.pathname === '/dashboard/employees' && 'Employees'}
                  {window.location.pathname === '/dashboard/individuals' && 'Individuals'}
                  {window.location.pathname === '/dashboard/projects' && 'Projects'}
                  {window.location.pathname === '/add-company' && 'Add Company'}
                  {window.location.pathname === '/add-individual' && 'Add Individual'}
                  {window.location.pathname === '/add-project' && 'Add Project'}
                  {window.location.pathname === '/add-employee' && 'Add Employee'}
                  {window.location.pathname.startsWith('/edit-company') && 'Edit Company'}
                  {window.location.pathname.startsWith('/edit-individual') && 'Edit Individual'}
                  {window.location.pathname.startsWith('/edit-project') && 'Edit Project'}
                  {window.location.pathname.startsWith('/edit-employee') && 'Edit Employee'}
                </h1>
              </div>
              
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`p-2 rounded-full transition-colors duration-200 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                >
                  {isDarkMode ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
                </button>
                <div className="relative">
                  <button className={`p-2 rounded-full transition-colors duration-200 ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                    <FiBell className="h-5 w-5" />
                  </button>
                  <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    <FiUser className="h-4 w-4" />
                  </div>
                  <span className="hidden md:block">Admin</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-md hover:bg-red-600/80 transition-colors duration-200 text-red-500"
                >
                  <FiLogOut className="h-5 w-5" />
                </button>
              </div>
            </header>

             {/* Main Content */}
             <main className="flex-1 overflow-y-auto p-6 pb-32">
               <div className="max-w-7xl mx-auto">
                 <Routes>
                   <Route path="/dashboard" element={<Dashboard isDarkMode={isDarkMode} activeTable="analytics" onNavigate={handleNavigation} />} />
                   <Route path="/dashboard/companies" element={<Dashboard isDarkMode={isDarkMode} activeTable="companies" onNavigate={handleNavigation} />} />
                   <Route path="/dashboard/employees" element={<Dashboard isDarkMode={isDarkMode} activeTable="employees" onNavigate={handleNavigation} />} />
                   <Route path="/dashboard/individuals" element={<Dashboard isDarkMode={isDarkMode} activeTable="individuals" onNavigate={handleNavigation} />} />
                   <Route path="/dashboard/projects" element={<Dashboard isDarkMode={isDarkMode} activeTable="projects" onNavigate={handleNavigation} />} />
                   <Route path="/add-company" element={<AddCompany isDarkMode={isDarkMode} />} />
                   <Route path="/add-individual" element={<AddIndividual isDarkMode={isDarkMode} />} />
                   <Route path="/add-project" element={<AddProject isDarkMode={isDarkMode} />} />
                   <Route path="/add-employee" element={<AddTeam isDarkMode={isDarkMode} />} />
                   <Route path="/edit-company/:id" element={<EditCompany isDarkMode={isDarkMode} />} />
                   <Route path="/edit-individual/:id" element={<EditIndividual isDarkMode={isDarkMode} />} />
                   <Route path="/edit-project/:id" element={<EditProject isDarkMode={isDarkMode} />} />
                   <Route path="/edit-employee/:id" element={<EditEmployee isDarkMode={isDarkMode} />} />
                   <Route path="/add-scraper-data" element={<AddScraperData isDarkMode={isDarkMode} />} />
                <Route path="/view-scraper" element={<ViewScraper isDarkMode={isDarkMode} />} />
                <Route path="/lead-management" element={<LeadManagement isDarkMode={isDarkMode} />} />
                <Route path="/improvement-report" element={<ImprovementReport isDarkMode={isDarkMode} />} />
                <Route path="/reports-view" element={<ReportsView isDarkMode={isDarkMode} />} />


                   <Route path="/" element={<Navigate to="/dashboard" />} />
                 </Routes>
               </div>
               

             </main>
             </div>
           </div>
           
           {/* Fixed Footer */}
           <footer className={`fixed bottom-0 left-0 right-0 z-10 py-5 px-6 border-t backdrop-blur-md shadow-2xl ${
             isDarkMode 
               ? 'bg-gradient-to-r from-gray-900/98 via-indigo-900/95 to-gray-900/98 border-indigo-700/50 text-gray-200' 
               : 'bg-gradient-to-r from-white/98 via-indigo-50/95 to-white/98 border-indigo-200/50 text-gray-800'
           }`}>
             <div className="max-w-7xl mx-auto">
               <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                 <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-6">
                   <div className="flex items-center space-x-2">
                     <div className={`w-2 h-2 rounded-full animate-pulse ${
                       isDarkMode ? 'bg-indigo-400' : 'bg-indigo-600'
                     }`}></div>
                     <p className="text-sm font-semibold tracking-wide">© {new Date().getFullYear()} TIME GLOBAL</p>
                   </div>
                   <div className="flex items-center space-x-3">
                     <span className={`text-xs px-3 py-1 rounded-full font-medium ${
                       isDarkMode ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/30' : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
                     }`}>Developed by Zahoor Ahmed</span>
                   </div>
                 </div>
                 <div className="flex items-center space-x-6">
                   <a href="#" className={`text-xs font-medium px-3 py-1 rounded-lg hover:scale-105 transition-all duration-300 ${
                     isDarkMode ? 'hover:bg-indigo-600/20 hover:text-indigo-300' : 'hover:bg-indigo-100 hover:text-indigo-700'
                   }`}>Privacy</a>
                   <a href="#" className={`text-xs font-medium px-3 py-1 rounded-lg hover:scale-105 transition-all duration-300 ${
                     isDarkMode ? 'hover:bg-indigo-600/20 hover:text-indigo-300' : 'hover:bg-indigo-100 hover:text-indigo-700'
                   }`}>Terms</a>
                   <a href="#" className={`text-xs font-medium px-3 py-1 rounded-lg hover:scale-105 transition-all duration-300 ${
                     isDarkMode ? 'hover:bg-indigo-600/20 hover:text-indigo-300' : 'hover:bg-indigo-100 hover:text-indigo-700'
                   }`}>Contact</a>
                 </div>
               </div>
               <div className={`mt-3 pt-3 border-t text-center ${
                 isDarkMode ? 'border-indigo-700/30' : 'border-indigo-200/50'
               }`}>
                 <p className="text-xs opacity-75 font-light">All rights reserved. Powered by innovation and dedication.</p>
               </div>
             </div>
           </footer>
    </div>
  );
}

// Login Page Component
function LoginPage() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gradient-to-br from-gray-900 to-indigo-950' : 'bg-gradient-to-br from-blue-50 to-indigo-100'} font-sans antialiased flex flex-col transition-colors duration-500`}>
      <div className="flex items-center justify-center min-h-screen p-6">
        <Login isDarkMode={isDarkMode} setIsAuthenticated={setIsAuthenticated} />
      </div>
    </div>
  );
}

// Main App Component with Router
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/*" element={<AppLayout />} />
      </Routes>
    </Router>
  );
}

export default App;