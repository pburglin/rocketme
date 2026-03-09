import React from 'react';
import { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { Interest } from '../context/AppContext';
import { Search, X, Users, QrCode, MessageSquare, Heart, Star, Phone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Contacts: React.FC = () => {
  const { state, isAuthenticated } = useApp();
  const navigate = useNavigate();
  
  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInterest, setSelectedInterest] = useState<string | null>(null);
  const [selectedContact, setSelectedContact] = useState<any | null>(null);

  const allInterests = useMemo(() => {
    const interests = new Set<string>();
    state?.contacts.forEach(c => c.interests?.forEach((i: Interest) => interests.add(i.name)));
    return Array.from(interests).sort();
  }, [state?.contacts]);

  const filteredContacts = useMemo(() => {
    if (!state?.contacts) return [];
    return state.contacts.filter(contact => {
      const matchesSearch = !searchTerm || 
        contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesInterest = !selectedInterest || contact.interests?.some((i: Interest) => i.name === selectedInterest);
      return matchesSearch && matchesInterest;
    });
  }, [state?.contacts, searchTerm, selectedInterest]);

  const getInitials = (name: string) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  };

  const getCommonInterests = (contactInterests: Interest[] = []) => {
    if (!state?.profile.interests) return [];
    return state.profile.interests.filter((i: Interest) => contactInterests?.some(ci => ci.name === i.name));
  };

  return (
    <div className="page">
      {/* Header */}
      <div className="contacts-header">
        <h2>Contacts</h2>
        <span className="contact-count">{state?.contacts?.length || 0} connections</span>
      </div>

      {/* Search Bar */}
      <div className="search-container">
        <div className="search-input-wrapper">
          <Search size={20} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-large"
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Interest Filter Pills */}
      {allInterests.length > 0 && (
        <div className="filter-pills-container">
          <div className="filter-pills">
            <button 
              className={`filter-pill ${!selectedInterest ? 'active' : ''}`}
              onClick={() => setSelectedInterest(null)}
            >
              All
            </button>
            {allInterests.slice(0, 6).map(interest => (
              <button 
                key={interest} 
                className={`filter-pill ${selectedInterest === interest ? 'active' : ''}`}
                onClick={() => setSelectedInterest(selectedInterest === interest ? null : interest)}
              >
                {interest}
              </button>
            ))}
            {allInterests.length > 6 && (
              <button className="filter-pill more">
                +{allInterests.length - 6}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Contacts List or Empty State */}
      {filteredContacts.length === 0 ? (
        <div className="empty-state-container">
          <div className="empty-icon">
            {searchTerm || selectedInterest ? <Search size={48} /> : <Users size={48} />}
          </div>
          {searchTerm || selectedInterest ? (
            <h3>No matches found</h3>
          ) : (
            <>
              <h3>No contacts yet</h3>
              <p>Start connecting with people who share your interests</p>
            </>
          )}
          {!searchTerm && !selectedInterest && (
            <button className="btn btn-primary empty-action">
              <QrCode size={18} /> Scan a QR Code
            </button>
          )}
        </div>
      ) : (
        <div className="contacts-list">
          {filteredContacts.map(contact => (
            <div 
              key={contact.id} 
              className="contact-card"
              onClick={() => setSelectedContact(contact)}
            >
              <div 
                className="contact-avatar" 
                style={{ background: `linear-gradient(135deg, hsl(${contact.name?.charCodeAt(0) * 10}, 70%, 50%), hsl(${contact.name?.charCodeAt(0) * 10 + 30}, 70%, 40%))` }}
              >
                {getInitials(contact.name)}
              </div>
              <div className="contact-info">
                <h3>{contact.name || 'Anonymous'}</h3>
                <p className="contact-email">{contact.email}</p>
                <div className="contact-interests">
                  {getCommonInterests(contact.interests).slice(0, 3).map(i => (
                    <span key={i.name} className="common-interest-pill">{i.name}</span>
                  ))}
                  {contact.interests?.length > 3 && (
                    <span className="more-count">+{contact.interests.length - 3}</span>
                  )}
                </div>
              </div>
              <div className="contact-arrow">›</div>
            </div>
          ))}
        </div>
      )}

      {/* Contact Detail Modal */}
      {selectedContact && (
        <div className="modal-overlay" onClick={() => setSelectedContact(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedContact(null)}>
              <X size={24} />
            </button>
            
            <div className="modal-header-section">
              <div 
                className="contact-avatar large" 
                style={{ background: `linear-gradient(135deg, hsl(${selectedContact.name?.charCodeAt(0) * 10}, 70%, 50%), hsl(${selectedContact.name?.charCodeAt(0) * 10 + 30}, 70%, 40%))` }}
              >
                {getInitials(selectedContact.name)}
              </div>
              <h2>{selectedContact.name || 'Anonymous'}</h2>
              {selectedContact.email && (
                <a href={`mailto:${selectedContact.email}`} className="contact-email-link">
                  {selectedContact.email}
                </a>
              )}
            </div>

            {selectedContact.phone && (
              <div className="contact-action-row">
                <a href={`tel:${selectedContact.phone}`} className="contact-action-btn">
                  <Phone size={18} /> Call
                </a>
                <a href={`sms:${selectedContact.phone}`} className="contact-action-btn">
                  <MessageSquare size={18} /> Text
                </a>
              </div>
            )}

            <div className="modal-section">
              <h4>
                <Heart size={16} className="section-icon" /> 
                Common Interests ({getCommonInterests(selectedContact.interests).length})
              </h4>
              <div className="interest-tags">
                {getCommonInterests(selectedContact.interests).map(i => (
                  <span key={i.name} className="interest-tag selected">{i.name}</span>
                ))}
                {getCommonInterests(selectedContact.interests).length === 0 && (
                  <span className="no-data">No common interests</span>
                )}
              </div>
            </div>

            <div className="modal-section">
              <h4>
                <Star size={16} className="section-icon" /> 
                All Interests ({selectedContact.interests?.length || 0})
              </h4>
              <div className="interest-list">
                {selectedContact.interests?.map((i: Interest) => (
                  <div key={i.name} className="interest-item">
                    <span className="interest-name">{i.name}</span>
                    {i.note && <span className="interest-note">{i.note}</span>}
                  </div>
                ))}
                {(!selectedContact.interests || selectedContact.interests.length === 0) && (
                  <span className="no-data">No interests listed</span>
                )}
              </div>
            </div>

            <p className="connection-date">
              Connected on {new Date(selectedContact.scannedAt).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Contacts;
