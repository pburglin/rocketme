import React, { useState, useEffect } from 'react';
import { useApp, availableInterests } from '../context/AppContext';
import type { Interest } from '../context/AppContext';
import { getProfileInfo } from '../utils/crypto';
import QRCode from 'react-qr-code';
import { Plus, Save, Key, Sparkles, User, Lock, Eye, EyeOff } from 'lucide-react';

const Me: React.FC = () => {
  const { state, updateProfile, isAuthenticated, login, loginWithPassKey, completeSetup, setupPassKey, refreshHasProfile, hasProfile } = useApp();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    interests: [] as Interest[]
  });
  const [selectedInterest, setSelectedInterest] = useState<Interest | null>(null);
  const [newInterestName, setNewInterestName] = useState('');
  const [showNewInterestInput, setShowNewInterestInput] = useState(false);
  const [passKeySetup, setPassKeySetup] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [profileInfo, setProfileInfo] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    refreshHasProfile();
    const info = getProfileInfo();
    setProfileInfo(info);
    setPassKeySetup(!!localStorage.getItem('rocketme_passkey_setup'));
  }, []);

  const handleLogin = () => {
    setLoginError('');
    const success = login(password);
    if (!success) {
      setLoginError('Invalid password. Please try again.');
    }
  };

  const handlePassKeyLogin = () => {
    setLoginError('');
    const success = loginWithPassKey();
    if (!success) {
      setLoginError('PassKey login failed. Please use password.');
    }
  };

  const handleSetupComplete = () => {
    if (!formData.name.trim() || !password.trim()) {
      alert('Please enter your name and a password');
      return;
    }
    completeSetup(formData, password);
  };

  const handleSetupPassKey = async () => {
    const success = await setupPassKey();
    if (success) {
      setPassKeySetup(true);
    } else {
      alert('PassKey setup is not available in this browser');
    }
  };

  const toggleInterest = (interestName: string) => {
    const existing = formData.interests.find(i => i.name === interestName);
    if (existing) {
      setFormData({
        ...formData,
        interests: formData.interests.filter(i => i.name !== interestName)
      });
    } else {
      setSelectedInterest({ name: interestName, note: '' });
    }
  };

  const addNewInterest = () => {
    if (newInterestName.trim()) {
      setFormData({
        ...formData,
        interests: [...formData.interests, { name: newInterestName.trim(), note: '' }]
      });
      setNewInterestName('');
      setShowNewInterestInput(false);
    }
  };

  const saveInterestNote = () => {
    if (selectedInterest) {
      const existing = formData.interests.find(i => i.name === selectedInterest.name);
      if (existing) {
        setFormData({
          ...formData,
          interests: formData.interests.map(i => 
            i.name === selectedInterest.name ? selectedInterest : i
          )
        });
      } else {
        setFormData({
          ...formData,
          interests: [...formData.interests, selectedInterest]
        });
      }
      setSelectedInterest(null);
    }
  };

  if (!isAuthenticated) {
    const passKeyAvailable = typeof window !== 'undefined' && window.PublicKeyCredential;
    
    if (hasProfile) {
      const displayName = profileInfo?.name || 'Your Profile';
      
      return (
        <div className="page">
          <div className="login-container">
            <div className="login-header">
              <h1 className="login-logo">🚀</h1>
              <h2>Welcome Back</h2>
              <p>Select your profile to unlock</p>
            </div>

            <div className="profile-select-card" onClick={handlePassKeyLogin}>
              <div className="profile-avatar">
                <User size={32} />
              </div>
              <div className="profile-info">
                <span className="profile-name">{displayName}</span>
                <span className="profile-status">Tap to unlock</span>
              </div>
              {passKeySetup && passKeyAvailable && (
                <div className="passkey-badge">
                  <Key size={16} />
                </div>
              )}
            </div>

            <div className="password-fallback">
              <p className="or-divider"><span>or</span></p>
              
              <div className="input-group">
                <label>Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  />
                  <button 
                    className="toggle-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="login-error">{loginError}</div>
              )}

              <button className="btn btn-primary" onClick={handleLogin}>
                <Lock size={18} /> Unlock
              </button>
              
              <div className="delete-profile-section">
                <button 
                  className="btn btn-danger-text"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete your profile and start fresh? This cannot be undone.')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                >
                  Delete Profile & Start Fresh
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="page">
        <div className="setup-wizard">
          <div className="setup-header">
            <Sparkles size={48} className="sparkle-icon" />
            <h2>Let's Set Up Your Profile</h2>
            <p>Tell others about yourself and what you love</p>
          </div>

          <div className="setup-section">
            <h3>Basic Info</h3>
            <div className="input-group">
              <label>Your Name *</label>
              <input 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="What should we call you?"
              />
            </div>
            <div className="input-group">
              <label>Email (optional)</label>
              <input 
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})}
                placeholder="your@email.com"
              />
            </div>
            <div className="input-group">
              <label>Create a Password *</label>
              <input 
                type="password"
                value={password} 
                onChange={e => setPassword(e.target.value)}
                placeholder="Create a password to secure your profile"
              />
              <span className="input-hint">This password encrypts your data locally</span>
            </div>
          </div>

          <div className="setup-section">
            <h3>Your Interests</h3>
            <p className="section-hint">Select what you're passionate about</p>
            
            <div className="interests-grid">
              {availableInterests.map(interest => {
                const isSelected = formData.interests.some(i => i.name === interest);
                return (
                  <button
                    key={interest}
                    type="button"
                    className={`interest-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                    {isSelected && <span className="check-mark">✓</span>}
                  </button>
                );
              })}
            </div>

            {showNewInterestInput ? (
              <div className="new-interest-input">
                <input
                  value={newInterestName}
                  onChange={e => setNewInterestName(e.target.value)}
                  placeholder="Type a new interest..."
                  onKeyDown={e => e.key === 'Enter' && addNewInterest()}
                  autoFocus
                />
                <button type="button" className="btn-add" onClick={addNewInterest}>Add</button>
                <button type="button" className="btn-cancel" onClick={() => setShowNewInterestInput(false)}>✕</button>
              </div>
            ) : (
              <button 
                type="button"
                className="btn-add-interest"
                onClick={() => setShowNewInterestInput(true)}
              >
                <Plus size={16} /> Add Custom Interest
              </button>
            )}
          </div>

          {formData.interests.length > 0 && (
            <div className="setup-section">
              <h3>Add Notes to Your Interests</h3>
              <p className="section-hint">Tap an interest to add details</p>
              
              <div className="selected-interests">
                {formData.interests.map(interest => (
                  <div 
                    key={interest.name}
                    className="interest-with-note"
                    onClick={() => setSelectedInterest({...interest})}
                  >
                    <span className="interest-name">{interest.name}</span>
                    {interest.note ? (
                      <span className="interest-note">{interest.note}</span>
                    ) : (
                      <span className="add-note-hint">+ Add note</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="setup-section">
            <h3>Quick Setup</h3>
            {!passKeySetup ? (
              <button type="button" className="btn btn-secondary" onClick={handleSetupPassKey}>
                <Key size={18} /> Set Up PassKey for Quick Login
              </button>
            ) : (
              <div className="passkey-enabled">
                ✓ PassKey enabled for quick login
              </div>
            )}
          </div>

          <button 
            type="button"
            className="btn btn-primary btn-large"
            onClick={handleSetupComplete}
          >
            <Save size={20} /> Complete Setup
          </button>
        </div>

        {selectedInterest && (
          <div className="modal-overlay" onClick={() => setSelectedInterest(null)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <h3>{selectedInterest.name}</h3>
              <p className="modal-hint">Add a note about this interest</p>
              <textarea
                value={selectedInterest.note || ''}
                onChange={e => setSelectedInterest({...selectedInterest, note: e.target.value})}
                placeholder={`e.g., I ride a Honda CRF300L Rally, mostly dirt trails in Arizona...`}
                rows={4}
                autoFocus
              />
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedInterest(null)}>Cancel</button>
                <button type="button" className="btn btn-primary" onClick={saveInterestNote}>Save Note</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const handleSave = () => {
    updateProfile(formData, password || 'default');
    setIsEditing(false);
  };

  return (
    <div className="page">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>My Profile</h2>
          <button type="button" className="btn-edit" onClick={() => {
            if (state?.profile) {
              setFormData({
                name: state.profile.name || '',
                email: state.profile.email || '',
                phone: state.profile.phone || '',
                address: state.profile.address || '',
                interests: state.profile.interests || []
              });
            }
            setIsEditing(!isEditing);
          }}>
            {isEditing ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {isEditing ? (
          <div className="profile-edit-form">
            <div className="edit-section">
              <h3 className="edit-section-title">Basic Information</h3>
              <div className="input-group">
                <label>Name</label>
                <input 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})} 
                  placeholder="Your name"
                />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="your@email.com"
                />
              </div>
              <div className="input-group">
                <label>Phone</label>
                <input 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div className="edit-section">
              <h3 className="edit-section-title">Your Interests ({formData.interests.length})</h3>
              {formData.interests.length === 0 ? (
                <p className="no-interests">No interests added yet. Add some below!</p>
              ) : (
                <div className="current-interests">
                  {formData.interests.map((interest, index) => (
                    <div 
                      key={index} 
                      className="interest-item-edit clickable"
                      onClick={() => setSelectedInterest({...interest})}
                    >
                      <div className="interest-main">
                        <span className="interest-name">{interest.name}</span>
                        <button 
                          type="button"
                          className="interest-remove"
                          onClick={(e) => {
                            e.stopPropagation();
                            setFormData({
                              ...formData,
                              interests: formData.interests.filter((_, i) => i !== index)
                            });
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      {interest.note ? (
                        <p className="interest-note">{interest.note}</p>
                      ) : (
                        <p className="interest-note-empty">Tap to add note</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="edit-section">
              <h3 className="edit-section-title">Add Interests</h3>
              <p className="section-hint">Select from common interests or create your own</p>
              
              <div className="interests-grid">
                {availableInterests.map(interest => {
                  const isSelected = formData.interests.some(i => i.name === interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      className={`interest-chip ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        if (!isSelected) {
                          setSelectedInterest({ name: interest, note: '' });
                        }
                      }}
                      disabled={isSelected}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>

              {showNewInterestInput ? (
                <div className="input-inline">
                  <input
                    value={newInterestName}
                    onChange={e => setNewInterestName(e.target.value)}
                    placeholder="Type a new interest..."
                    onKeyDown={e => e.key === 'Enter' && addNewInterest()}
                    autoFocus
                  />
                  <button type="button" className="btn-inline btn-inline-add" onClick={addNewInterest}>Add</button>
                  <button type="button" className="btn-inline btn-inline-cancel" onClick={() => setShowNewInterestInput(false)}>✕</button>
                </div>
              ) : (
                <button 
                  type="button" 
                  className="btn-add-interest" 
                  onClick={() => setShowNewInterestInput(true)}
                >
                  <Plus size={16} /> Add Custom Interest
                </button>
              )}
            </div>

            <button type="button" className="btn btn-primary btn-save" onClick={handleSave}>Save Profile</button>
          </div>
        ) : (
          <div className="qr-container">
            <div className="qr-code">
              <QRCode value={JSON.stringify(state?.profile)} size={200} />
            </div>
            <p style={{ marginTop: '1rem', color: 'var(--text-light)', fontSize: '0.875rem' }}>
              Scan this code to share your profile
            </p>
            <div style={{ marginTop: '1rem', textAlign: 'center' }}>
              <h3>{state?.profile.name || 'Anonymous'}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{state?.profile.email}</p>
              <div className="interest-tags" style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
                {state?.profile.interests?.map(i => (
                  <span key={i.name} className="interest-tag" title={i.note}>
                    {i.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Me;
