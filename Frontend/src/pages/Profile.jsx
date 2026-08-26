import React, { useState, useEffect } from 'react';
import { 
  User, Calendar, FileText, ArrowRight, Shield, Award, 
  MapPin, Laptop, Plus, Check, Clock, Download, AlertTriangle 
} from 'lucide-react';
import { authService } from '../services/authService';
import { appointmentService } from '../services/appointmentService';
import { reportService } from '../services/reportService';
import { settingsService } from '../services/settingsService';

export default function Profile({ currentLoggedInUser, onUserClick }) {
  const [profileData, setProfileData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [reports, setReports] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    title: '',
    description: '',
    dateTime: '',
    durationMin: 30,
    type: 'Consultation'
  });
  const [showBooking, setShowBooking] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadProfileAndServices = async () => {
    setLoading(true);
    try {
      // 1. Fetch user analytics events from Express
      const res = await fetch(`http://localhost:5000/api/analytics/user/${currentLoggedInUser}`);
      if (res.ok) {
        const data = await res.json();
        setProfileData(data);
      }

      // 2. Load Appointments
      const appts = await appointmentService.getAppointments(currentLoggedInUser);
      setAppointments(appts);

      // 3. Load Settings Toggles
      const setts = await settingsService.getSettings(currentLoggedInUser);
      setSettings(setts);

      // 4. Load Reports
      const reps = await reportService.getAvailableReports(currentLoggedInUser);
      setReports(reps);
    } catch (err) {
      console.error("Error fetching profile records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      await Promise.resolve();
      if (!active) return;
      if (currentLoggedInUser) {
        loadProfileAndServices();
      }
    };
    load();
    return () => { active = false; };
  }, [currentLoggedInUser]);

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!bookingForm.title || !bookingForm.dateTime) {
      alert("Please fill in the title and scheduled date.");
      return;
    }
    
    try {
      const data = await appointmentService.bookAppointment(currentLoggedInUser, bookingForm);
      setAppointments(prev => [data, ...prev]);
      setBookingForm({
        title: '',
        description: '',
        dateTime: '',
        durationMin: 30,
        type: 'Consultation'
      });
      setShowBooking(false);
      setSuccessMsg("Appointment booked successfully!");
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownloadReport = async (report) => {
    try {
      await reportService.triggerReportDownload(report.id, currentLoggedInUser, report.title.toLowerCase().replace(/\s+/g, '_'));
    } catch (err) {
      console.error(err);
    }
  };

  if (!currentLoggedInUser) {
    return (
      <div className="panel animate-fade-in" style={{ textAlign: 'center', padding: '40px 20px' }}>
        <User size={48} className="brand-icon" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
        <h3 style={{ fontSize: '18px', color: 'var(--text-main)' }}>Authentication Required</h3>
        <p style={{ fontSize: '14px', marginTop: '8px', maxWidth: '320px', margin: '8px auto 20px' }}>
          Please select simulated identity or sign in to access your dashboard profile.
        </p>
      </div>
    );
  }

  const device = authService.getDevice();
  const location = authService.getLocation();

  return (
    <div className="profile-container animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Profile Banner */}
      <div className="panel" style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap', background: 'linear-gradient(135deg, rgba(18, 20, 29, 0.9) 0%, rgba(139, 92, 246, 0.08) 100%)' }}>
        <div className="avatar-circle" style={{ width: '80px', height: '80px', fontSize: '32px', fontWeight: 'bold' }}>
          {currentLoggedInUser.slice(0, 2).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--text-main)' }}>@{currentLoggedInUser}</h2>
          <div style={{ display: 'flex', gap: '16px', marginTop: '6px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <MapPin size={14} style={{ color: 'var(--accent)' }} />
              {location}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <Laptop size={14} style={{ color: 'var(--secondary)' }} />
              {device}
            </span>
          </div>
        </div>

        {/* Channels configuration status summary */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: settings?.emailNotifications ? 'rgba(59, 130, 246, 0.15)' : 'rgba(255,255,255,0.02)', color: settings?.emailNotifications ? '#3b82f6' : 'var(--text-darker)', border: '1px solid var(--border-color)', fontWeight: 'bold' }}>Email</span>
          <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: settings?.whatsappNotifications ? 'rgba(16, 185, 129, 0.15)' : 'rgba(255,255,255,0.02)', color: settings?.whatsappNotifications ? '#10b981' : 'var(--text-darker)', border: '1px solid var(--border-color)', fontWeight: 'bold' }}>WhatsApp</span>
          <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: settings?.smsNotifications ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255,255,255,0.02)', color: settings?.smsNotifications ? '#f59e0b' : 'var(--text-darker)', border: '1px solid var(--border-color)', fontWeight: 'bold' }}>SMS</span>
          <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: settings?.inAppNotifications ? 'rgba(139, 92, 246, 0.15)' : 'rgba(255,255,255,0.02)', color: settings?.inAppNotifications ? '#8b5cf6' : 'var(--text-darker)', border: '1px solid var(--border-color)', fontWeight: 'bold' }}>In-App</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        {/* Row 1: Activity Stats & Reports */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
          
          {/* User Activity Analytics Stats */}
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: '14px' }}>
              <Award size={18} />
              Recent Ingestion Logs Summary
            </h3>
            
            {loading ? (
              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Analyzing metrics...</div>
            ) : profileData ? (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '14px', marginBottom: '20px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Total Events</span>
                    <h4 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary)' }}>{profileData.totalUserEvents || 0}</h4>
                  </div>
                  {Object.entries(profileData.activityBreakdown || {}).map(([type, cnt]) => (
                    <div key={type} style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{type}s</span>
                      <h4 style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--secondary)' }}>{cnt}</h4>
                    </div>
                  ))}
                </div>

                {profileData.recentEvents && profileData.recentEvents.length > 0 ? (
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 'bold' }}>Latest Events Stream (Cassandra / LocalCache)</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px', maxHeight: '180px', overflowY: 'auto' }}>
                      {profileData.recentEvents.slice(0, 5).map(e => (
                        <div key={e.event_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'rgba(0,0,0,0.15)', borderRadius: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                          <span style={{ color: 'var(--text-main)' }}>{e.event_type.toUpperCase()} - Post {e.post_id}</span>
                          <span style={{ color: 'var(--text-darker)' }}>{new Date(e.event_time).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No historical logs available for simulation cache. Use feed to trigger actions.</div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No activity statistics recorded yet.</div>
            )}
          </div>

          {/* Downloadable Reports Panel */}
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: '14px' }}>
              <FileText size={18} />
              Platform Diagnostics & Activity Reports
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Download pre-compiled CSV analysis summaries of your ingestion event logs.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reports.map(rep => (
                <div key={rep.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                  <div>
                    <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>{rep.title}</span>
                    <div style={{ display: 'flex', gap: '8px', fontSize: '10px', color: 'var(--text-darker)', marginTop: '2px' }}>
                      <span>{rep.type}</span>
                      <span>•</span>
                      <span>{rep.size}</span>
                      <span>•</span>
                      <span>{rep.date}</span>
                    </div>
                  </div>
                  <button 
                    className="btn btn-secondary" 
                    onClick={() => handleDownloadReport(rep)}
                    style={{ padding: '6px 12px', fontSize: '11px' }}
                  >
                    <Download size={12} />
                    Download
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Appointments Scheduling Panel */}
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 className="panel-title" style={{ margin: 0 }}>
                <Calendar size={18} />
                Socio-Stream Developer Appointments
              </h3>
              <button 
                className="btn btn-primary"
                onClick={() => setShowBooking(!showBooking)}
                style={{ padding: '4px 10px', fontSize: '11px' }}
              >
                <Plus size={12} />
                {showBooking ? 'Close Form' : 'Book Session'}
              </button>
            </div>

            {successMsg && (
              <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: 'var(--color-success)', padding: '8px 12px', borderRadius: '4px', marginBottom: '12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Check size={14} />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Booking Form Overlay/Drawer */}
            {showBooking && (
              <form onSubmit={handleBookAppointment} style={{ background: 'rgba(0,0,0,0.2)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px', border: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Session Title</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Ingestion latency check"
                      value={bookingForm.title}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, title: e.target.value }))}
                      style={{ background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '6px 8px', borderRadius: '4px', fontSize: '12px' }}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Consultation Type</label>
                    <select 
                      value={bookingForm.type}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, type: e.target.value }))}
                      style={{ background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '6px 8px', borderRadius: '4px', fontSize: '12px' }}
                    >
                      <option value="Consultation">Tech Advisory</option>
                      <option value="Review Demo">Architecture Walkthrough</option>
                      <option value="Custom Training">Developer Q&A</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Date & Time</label>
                    <input 
                      type="datetime-local" 
                      value={bookingForm.dateTime}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, dateTime: e.target.value }))}
                      style={{ background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '6px 8px', borderRadius: '4px', fontSize: '12px' }}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Duration</label>
                    <select 
                      value={bookingForm.durationMin}
                      onChange={(e) => setBookingForm(prev => ({ ...prev, durationMin: parseInt(e.target.value) }))}
                      style={{ background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '6px 8px', borderRadius: '4px', fontSize: '12px' }}
                    >
                      <option value={15}>15 Mins</option>
                      <option value={30}>30 Mins</option>
                      <option value={45}>45 Mins</option>
                      <option value={60}>60 Mins</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Description / Notes</label>
                  <textarea 
                    placeholder="Provide details about Cassandra configurations or pipelines to review..."
                    value={bookingForm.description}
                    onChange={(e) => setBookingForm(prev => ({ ...prev, description: e.target.value }))}
                    style={{ background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--border-color)', padding: '6px 8px', borderRadius: '4px', fontSize: '12px', minHeight: '60px', fontFamily: 'inherit' }}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ padding: '8px', fontSize: '12px', marginTop: '4px' }}>
                  Confirm Appointment Schedule
                </button>
              </form>
            )}

            {/* List Appointments */}
            {appointments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', color: 'var(--text-muted)', fontSize: '12px' }}>
                No developer appointments scheduled. Book a session using the button above.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {appointments.map(appt => (
                  <div key={appt.id} style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px' }}>
                      <div>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-main)' }}>{appt.title}</span>
                        <span style={{ fontSize: '10px', background: 'rgba(139,92,246,0.1)', color: 'var(--primary)', padding: '1px 6px', borderRadius: '4px', marginLeft: '8px', fontWeight: 'bold' }}>
                          {appt.type}
                        </span>
                      </div>
                      <span style={{ fontSize: '10px', background: appt.status === 'CONFIRMED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)', color: appt.status === 'CONFIRMED' ? 'var(--color-success)' : 'var(--color-warning)', padding: '2px 8px', borderRadius: '50px', fontWeight: 'bold' }}>
                        {appt.status}
                      </span>
                    </div>
                    
                    {appt.description && (
                      <p style={{ fontSize: '12px', marginTop: '6px', color: 'var(--text-muted)' }}>
                        {appt.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', gap: '16px', fontSize: '11px', color: 'var(--text-darker)', marginTop: '8px', alignItems: 'center' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} />
                        {new Date(appt.dateTime).toLocaleString()}
                      </span>
                      <span>•</span>
                      <span>{appt.durationMin} minutes</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
