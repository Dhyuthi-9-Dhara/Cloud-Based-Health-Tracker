import React, { useState, useEffect } from 'react';
import { 
  Bell, Trash2, CheckCircle2, MessageSquare, Mail, Smartphone, Info, 
  AlertTriangle, Check, CheckSquare, Sparkles, Filter 
} from 'lucide-react';
import { notificationService } from '../services/notificationService';
import { getLoggedUser } from '../api';

export default function Notifications() {
  const user = getLoggedUser();
  const currentLoggedInUser = user ? user.userId.toString() : null;
  
  const [notifications, setNotifications] = useState([]);
  const [activeChannelFilter, setActiveChannelFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadNotifications = async () => {
    if (!currentLoggedInUser) return;
    setLoading(true);
    try {
      const data = await notificationService.getNotifications(currentLoggedInUser);
      setNotifications(data);
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      loadNotifications();
    };
    load();
    return () => { active = false; };
  }, [currentLoggedInUser]);

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      // Persist mock change
      saveMockChanges(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    saveMockChanges(updated);
    setMessage('All notifications marked as read.');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      const updated = notifications.filter(n => n.id !== id);
      setNotifications(updated);
      saveMockChanges(updated);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAll = () => {
    if (window.confirm("Are you sure you want to clear all notifications?")) {
      setNotifications([]);
      saveMockChanges([]);
      setMessage('All notifications cleared.');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const saveMockChanges = (updatedList) => {
    if (currentLoggedInUser) {
      localStorage.setItem(`socio_stream_notifications_${currentLoggedInUser}`, JSON.stringify(updatedList));
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeChannelFilter === 'ALL') return true;
    return n.channel === activeChannelFilter;
  });

  const getChannelBadge = (channel) => {
    switch (channel) {
      case 'EMAIL':
        return { label: 'Email', color: 'rgba(59, 130, 246, 0.15)', text: '#3b82f6', icon: <Mail size={12} /> };
      case 'WHATSAPP':
        return { label: 'WhatsApp', color: 'rgba(16, 185, 129, 0.15)', text: '#10b981', icon: <MessageSquare size={12} /> };
      case 'SMS':
        return { label: 'SMS', color: 'rgba(245, 158, 11, 0.15)', text: '#f59e0b', icon: <Smartphone size={12} /> };
      default:
        return { label: 'In-App', color: 'rgba(139, 92, 246, 0.15)', text: '#8b5cf6', icon: <Bell size={12} /> };
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={16} style={{ color: 'var(--color-success)' }} />;
      case 'warning':
        return <AlertTriangle size={16} style={{ color: 'var(--color-warning)' }} />;
      default:
        return <Info size={16} style={{ color: 'var(--secondary)' }} />;
    }
  };

  if (!currentLoggedInUser) {
    return (
      <div className="panel animate-fade-in" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <Bell size={48} className="brand-icon" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
        <h3 style={{ fontSize: '18px', color: 'var(--text-main)' }}>Authentication Required</h3>
        <p style={{ fontSize: '14px', marginTop: '8px', maxWidth: '320px', margin: '8px auto 20px' }}>
          Please select simulated identity or sign in to access your notification workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="panel animate-fade-in">
      <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bell className="brand-icon" size={20} />
          <div>
            <h3 className="panel-title" style={{ margin: 0 }}>Notification Dispatch Center</h3>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Real-time alerts via multiple delivery channels</span>
          </div>
        </div>
        
        {notifications.length > 0 && (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={handleMarkAllRead} style={{ padding: '6px 12px', fontSize: '11px' }}>
              <CheckSquare size={13} />
              Mark All Read
            </button>
            <button className="btn" onClick={handleDeleteAll} style={{ padding: '6px 12px', fontSize: '11px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)' }}>
              <Trash2 size={13} />
              Clear All
            </button>
          </div>
        )}
      </div>

      {message && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: 'var(--color-success)', padding: '10px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Check size={16} />
          <span>{message}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '20px', overflowX: 'auto' }}>
        {['ALL', 'IN_APP', 'SMS', 'WHATSAPP', 'EMAIL'].map(ch => {
          const count = ch === 'ALL' ? notifications.length : notifications.filter(n => n.channel === ch).length;
          return (
            <button 
              key={ch}
              onClick={() => setActiveChannelFilter(ch)}
              className={`btn ${activeChannelFilter === ch ? 'btn-primary' : ''}`}
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '50px', border: activeChannelFilter === ch ? 'none' : '1px solid var(--border-color)', background: activeChannelFilter === ch ? '' : 'rgba(255,255,255,0.02)' }}
            >
              {ch.replace('_', ' ')}
              <span style={{ fontSize: '10px', opacity: 0.7, marginLeft: '6px', background: activeChannelFilter === ch ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)', padding: '2px 6px', borderRadius: '10px' }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notifications list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>Loading notification history...</div>
      ) : filteredNotifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.01)' }}>
          <Sparkles size={32} style={{ color: 'var(--text-darker)', margin: '0 auto 12px' }} />
          <h4 style={{ color: 'var(--text-muted)', fontSize: '14px' }}>All Clear!</h4>
          <p style={{ fontSize: '12px', marginTop: '4px' }}>No notifications found for channel filter: {activeChannelFilter.replace('_', ' ')}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filteredNotifications.map(n => {
            const badge = getChannelBadge(n.channel);
            return (
              <div 
                key={n.id} 
                className="event-item" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  background: n.read ? 'rgba(255, 255, 255, 0.01)' : 'rgba(139, 92, 246, 0.03)',
                  border: n.read ? '1px solid var(--border-color)' : '1px solid rgba(139, 92, 246, 0.15)',
                  borderRadius: 'var(--radius-md)', 
                  padding: '14px 18px',
                  animation: 'none'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1 }}>
                  <div style={{ marginTop: '3px' }}>
                    {getTypeIcon(n.type)}
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: '600', color: n.read ? 'var(--text-muted)' : 'var(--text-main)', fontSize: '14px' }}>
                        {n.title}
                      </span>
                      
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: badge.color, color: badge.text, padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
                        {badge.icon}
                        <span>{badge.label}</span>
                      </div>

                      {!n.read && (
                        <span style={{ background: 'var(--primary)', color: 'white', fontSize: '9px', fontWeight: '700', padding: '1px 5px', borderRadius: '3px', textTransform: 'uppercase' }}>
                          New
                        </span>
                      )}
                    </div>
                    
                    <span style={{ fontSize: '13px', color: n.read ? 'var(--text-muted)' : 'var(--text-main)' }}>
                      {n.message}
                    </span>
                    
                    <span style={{ fontSize: '10px', color: 'var(--text-darker)' }}>
                      {new Date(n.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginLeft: '12px' }}>
                  {!n.read && (
                    <button 
                      className="btn" 
                      onClick={() => handleMarkAsRead(n.id)}
                      style={{ padding: '6px 10px', borderRadius: '5px', borderColor: 'var(--border-color)' }}
                      title="Mark as read"
                    >
                      <Check size={14} />
                    </button>
                  )}
                  <button 
                    className="btn" 
                    onClick={() => handleDelete(n.id)}
                    style={{ padding: '6px 10px', borderRadius: '5px', borderColor: 'var(--border-color)', color: 'var(--color-danger)' }}
                    title="Delete Notification"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
