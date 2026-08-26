import { Activity, Calendar, Droplet, FileText, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { appointmentService, getLoggedUser, healthRecordService, reportService } from '../api';
import Header from '../components/Header';
import Sparkline from '../components/Sparkline';

function getBpStatus(systolic, diastolic) {
  if (!systolic || !diastolic) return null;
  if (systolic >= 180 || diastolic >= 120) return { label: 'Hypertensive crisis — seek care', tone: 'danger' };
  if (systolic >= 140 || diastolic >= 90) return { label: 'High blood pressure (stage 2)', tone: 'danger' };
  if (systolic >= 130 || diastolic >= 80) return { label: 'High blood pressure (stage 1)', tone: 'warning' };
  if (systolic >= 120) return { label: 'Elevated blood pressure', tone: 'warning' };
  return { label: 'Blood pressure is within normal range', tone: 'success' };
}

export default function Dashboard() {
  const [vitals, setVitals] = useState({
    bp: null, bpDate: null, bpSys: null, bpDia: null,
    hr: null, weight: null, height: null,
    sugar: null, sugarDate: null,
    bloodGroup: null,
  });
  const [weightTrend, setWeightTrend] = useState([]);
  const [recordsCount, setRecordsCount] = useState(0);
  const [appointmentsCount, setAppointmentsCount] = useState(0);
  const [reportsCount, setReportsCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const user = getLoggedUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadDashboardData = async () => {
      setLoading(true);
      setError('');
      try {
        const records = await healthRecordService.list();
        setRecordsCount(records ? records.length : 0);

        if (records && records.length > 0) {
          const sorted = [...records].sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));

          const latestBP = sorted.find(r => r.bloodPressureSystolic && r.bloodPressureDiastolic);
          const latestHR = sorted.find(r => r.heartRate);
          const latestW = sorted.find(r => r.weight);
          const latestH = sorted.find(r => r.height);
          const latestSugar = sorted.find(r => r.sugarLevel);
          const latestBloodGroup = sorted.find(r => r.bloodGroup);

          setVitals({
            bp: latestBP ? `${latestBP.bloodPressureSystolic}/${latestBP.bloodPressureDiastolic}` : null,
            bpDate: latestBP ? latestBP.recordedAt : null,
            bpSys: latestBP ? latestBP.bloodPressureSystolic : null,
            bpDia: latestBP ? latestBP.bloodPressureDiastolic : null,
            hr: latestHR ? latestHR.heartRate : null,
            weight: latestW ? latestW.weight : null,
            height: latestH ? latestH.height : null,
            sugar: latestSugar ? latestSugar.sugarLevel : null,
            sugarDate: latestSugar ? latestSugar.recordedAt : null,
            bloodGroup: latestBloodGroup ? latestBloodGroup.bloodGroup : null,
          });

          // Last 4 weight readings, oldest to newest, for the trend sparkline
          const weightReadings = [...records]
            .filter(r => r.weight)
            .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))
            .slice(-4)
            .map(r => r.weight);
          setWeightTrend(weightReadings);
        }

        const reports = await reportService.list();
        setReportsCount(reports ? reports.length : 0);

        const appointments = await appointmentService.list();
        setAppointmentsCount(appointments ? appointments.length : 0);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        setError('Failed to fetch dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [navigate]);

  const bpStatus = getBpStatus(vitals.bpSys, vitals.bpDia);
  const totalActivity = recordsCount + reportsCount + appointmentsCount;

  const readingDateLabel = vitals.bpDate
    ? new Date(vitals.bpDate).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    : null;

  return (
    <div className="animate-fade-in">
      <Header title="Patient Dashboard" />
      <div className="page-body">
        {error && <div className="error-banner">{error}</div>}

        {loading ? (
          <div className="loading-spinner"></div>
        ) : (
          <div className="dashboard-content">
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '22px' }}>Welcome back, {user ? user.username : 'Patient'}!</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>Here's your latest health summary.</p>
            </div>

            {/* Latest Reading hero */}
            <div className="hero-card">
              <div className="hero-label">
                {vitals.bp ? `LATEST READING · ${readingDateLabel}` : 'LATEST READING'}
              </div>
              <div className="hero-reading-row">
                <div>
                  <span className="hero-value">
                    {vitals.bp || '—/—'}
                    <span className="hero-unit">mmHg</span>
                  </span>
                </div>
                <div className="hero-metrics">
                  <div className="hero-metric">
                    <div className="hero-metric-num">{vitals.hr ?? '—'}</div>
                    <div className="hero-metric-label">bpm</div>
                  </div>
                  <div className="hero-metric">
                    <div className="hero-metric-num">{vitals.weight ?? '—'}</div>
                    <div className="hero-metric-label">kg</div>
                  </div>
                  <div className="hero-metric">
                    <div className="hero-metric-num">{vitals.height ?? '—'}</div>
                    <div className="hero-metric-label">cm</div>
                  </div>
                </div>
              </div>
              {bpStatus ? (
                <div className="hero-status">{bpStatus.label}</div>
              ) : (
                <div className="hero-status">Log a blood pressure reading to see your status</div>
              )}
            </div>

            {/* Weight trend + Sugar/Blood group summary */}
            <div className="dashboard-mini-grid">
              <div className="panel" style={{ marginBottom: 0 }}>
                <div className="mini-panel-header">
                  <h4>Weight trend</h4>
                  <span>Last {weightTrend.length || 0} readings</span>
                </div>
                <div className="trend-chart-wrap">
                  <Sparkline points={weightTrend} height={120} />
                </div>
              </div>

              <div className="panel" style={{ marginBottom: 0 }}>
                <div className="summary-list">
                  <div className="summary-item">
                    <div className="summary-item-label">
                      <Droplet size={14} style={{ color: 'var(--color-warning)' }} /> Sugar level
                    </div>
                    {vitals.sugar ? (
                      <div className="summary-item-value">{vitals.sugar} mg/dL</div>
                    ) : (
                      <div className="summary-item-value muted">Not recorded yet</div>
                    )}
                  </div>
                  <div className="summary-item">
                    <div className="summary-item-label">
                      <Activity size={14} style={{ color: 'var(--color-danger)' }} /> Blood group
                    </div>
                    {vitals.bloodGroup ? (
                      <div className="summary-item-value">{vitals.bloodGroup}</div>
                    ) : (
                      <div className="summary-item-value muted">Not recorded yet</div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Activity summary pills */}
            <div className="activity-grid">
              <div className="activity-pill">
                <div className="activity-icon" style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--color-danger)' }}>
                  <Activity size={20} />
                </div>
                <div>
                  <div className="activity-number">{recordsCount}</div>
                  <div className="activity-label">Health records</div>
                </div>
              </div>

              <div className="activity-pill">
                <div className="activity-icon" style={{ background: 'var(--primary-glow)', color: 'var(--primary)' }}>
                  <Calendar size={20} />
                </div>
                <div>
                  <div className="activity-number">{appointmentsCount}</div>
                  <div className="activity-label">Appointments</div>
                </div>
              </div>

              <div className="activity-pill">
                <div className="activity-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--color-success)' }}>
                  <FileText size={20} />
                </div>
                <div>
                  <div className="activity-number">{reportsCount}</div>
                  <div className="activity-label">Medical reports</div>
                </div>
              </div>

              <div className="activity-pill">
                <div className="activity-icon" style={{ background: 'rgba(139, 92, 246, 0.12)', color: '#8b5cf6' }}>
                  <TrendingUp size={20} />
                </div>
                <div>
                  <div className="activity-number">{totalActivity}</div>
                  <div className="activity-label">Total activity</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}