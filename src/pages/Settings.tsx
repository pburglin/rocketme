import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Download, Upload, Trash2, Moon, Sun, Info, AlertTriangle, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SettingsPage: React.FC = () => {
  const { state, exportData, importData, logout, isAuthenticated } = useApp();
  const navigate = useNavigate();
  
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('rocketme_dark_mode') === 'true';
  });
  const [importString, setImportString] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('rocketme_dark_mode', 'true');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('rocketme_dark_mode', 'false');
    }
  }, [darkMode]);

  const handleExport = () => {
    if (!password) {
      setMessage({ type: 'error', text: 'Enter password to export' });
      return;
    }
    const data = exportData(password);
    navigator.clipboard.writeText(data);
    setMessage({ type: 'success', text: 'Encrypted data copied to clipboard!' });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleImport = () => {
    if (!password || !importString) {
      setMessage({ type: 'error', text: 'Enter password and data' });
      return;
    }
    const success = importData(importString, password);
    if (success) {
      setMessage({ type: 'success', text: 'Data imported successfully!' });
      setImportString('');
      setShowImportModal(false);
    } else {
      setMessage({ type: 'error', text: 'Import failed - wrong password or data' });
    }
    setTimeout(() => setMessage(null), 3000);
  };

  const handleClearData = () => {
    if (confirm('Are you sure? This will delete all your data permanently.')) {
      localStorage.clear();
      logout();
    }
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div className="page">
      <div className="settings-container">
        <h2 className="settings-title">Settings</h2>
        
        <div className="settings-section">
          <h3 className="section-title">
            <Moon size={18} /> Appearance
          </h3>
          <div className="appearance-row">
            <div className="appearance-label">
              <span>{darkMode ? <Sun size={20} /> : <Moon size={20} />}</span>
              <span>Dark Mode</span>
            </div>
            <button 
              className={`theme-toggle ${darkMode ? 'active' : ''}`}
              onClick={toggleDarkMode}
            >
              <span className="toggle-track">
                <span className="toggle-thumb"></span>
              </span>
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="section-title">
            <Download size={18} /> Data Management
          </h3>
          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>
          
          <div className="button-row">
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download size={16} /> Export
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowImportModal(true)}>
              <Upload size={16} /> Import
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h3 className="section-title">
            <Info size={18} /> About
          </h3>
          <div className="about-info">
            <div className="info-item">
              <span className="info-label">Contacts</span>
              <span className="info-value">{state?.contacts?.length || 0}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Version</span>
              <span className="info-value">1.0.0</span>
            </div>
          </div>
        </div>

        <div className="settings-section danger-zone">
          <h3 className="section-title danger">
            <AlertTriangle size={18} /> Danger Zone
          </h3>
          <p className="danger-warning">This action cannot be undone. All your data will be permanently deleted.</p>
          <button className="btn btn-danger-full" onClick={handleClearData}>
            <Trash2 size={18} /> Clear All Data
          </button>
        </div>

        {message && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}
      </div>

      {/* Import Modal */}
      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowImportModal(false)}>
              <X size={20} />
            </button>
            <h3>Import Data</h3>
            <p className="modal-hint">Paste your exported encrypted string below:</p>
            <textarea
              value={importString}
              onChange={(e) => setImportString(e.target.value)}
              placeholder="Paste encrypted data..."
              rows={4}
            />
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowImportModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleImport}>Import</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
