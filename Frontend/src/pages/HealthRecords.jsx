import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { healthRecordService } from '../api';
import Sparkline from '../components/Sparkline';

const VITAL_OPTIONS = [
  { value: 'all', label: 'All Vitals' },
  { value: 'weight', label: 'Weight' },
  { value: 'height', label: 'Height' },
  { value: 'bp', label: 'Blood Pressure' },
  { value: 'heartRate', label: 'Heart Rate' },
];

function HealthRecords() {
  const [records, setRecords] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [bpSystolic, setBpSystolic] = useState('');
  const [bpDiastolic, setBpDiastolic] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [recordedAt, setRecordedAt] = useState('');
  const [notes, setNotes] = useState('');

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedVital, setSelectedVital] = useState('all');
  const [appliedFilters, setAppliedFilters] = useState({ startDate: '', endDate: '', vital: 'all' });

  // Pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const loadRecords = async () => {
    try {
      const data = await healthRecordService.list();
      setRecords(data || []);
    } catch (err) {
      console.error('Failed to load health records', err);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      const recDate = r.recordedAt ? new Date(r.recordedAt) : null;
      if (appliedFilters.startDate && recDate && recDate < new Date(appliedFilters.startDate)) return false;
      if (appliedFilters.endDate && recDate && recDate > new Date(appliedFilters.endDate + 'T23:59:59')) return false;
      if (appliedFilters.vital === 'weight' && r.weight == null) return false;
      if (appliedFilters.vital === 'height' && r.height == null) return false;
      if (appliedFilters.vital === 'bp' && (r.bloodPressureSystolic == null || r.bloodPressureDiastolic == null)) return false;
      if (appliedFilters.vital === 'heartRate' && r.heartRate == null) return false;
      return true;
    }).sort((a, b) => new Date(b.recordedAt) - new Date(a.recordedAt));
  }, [records, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / rowsPerPage));
  const paginatedRecords = filteredRecords.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const applyFilters = () => {
    setAppliedFilters({ startDate, endDate, vital: selectedVital });
    setPage(1);
  };

  const openModal = (record = null) => {
    if (record) {
      setEditingId(record.id);
      setWeight(record.weight || '');
      setHeight(record.height || '');
      setBpSystolic(record.bloodPressureSystolic || '');
      setBpDiastolic(record.bloodPressureDiastolic || '');
      setHeartRate(record.heartRate || '');
      setRecordedAt(record.recordedAt ? record.recordedAt.substring(0, 16) : '');
      setNotes(record.notes || '');
    } else {
      setEditingId(null);
      setWeight(''); setHeight(''); setBpSystolic(''); setBpDiastolic('');
      setHeartRate(''); setRecordedAt(''); setNotes('');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      weight: weight ? parseFloat(weight) : null,
      height: height ? parseFloat(height) : null,
      bloodPressureSystolic: bpSystolic ? parseInt(bpSystolic) : null,
      bloodPressureDiastolic: bpDiastolic ? parseInt(bpDiastolic) : null,
      heartRate: heartRate ? parseInt(heartRate) : null,
      recordedAt,
      notes,
    };
    try {
      if (editingId) await healthRecordService.update(editingId, payload);
      else await healthRecordService.create(payload);
      closeModal();
      loadRecords();
    } catch (err) {
      console.error('Failed to save health record', err);
      alert('Failed to save health record');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this health record?')) return;
    try {
      await healthRecordService.delete(id);
      loadRecords();
    } catch (err) {
      console.error('Failed to delete health record', err);
      alert('Failed to delete health record');
    }
  };

  const formatRow = (r) => ({
    Date: r.recordedAt ? new Date(r.recordedAt).toLocaleString() : '-',
    Weight: r.weight ?? '-',
    Height: r.height ?? '-',
    BP: `${r.bloodPressureSystolic ?? '-'}/${r.bloodPressureDiastolic ?? '-'}`,
    'Heart Rate': r.heartRate ?? '-',
    Notes: r.notes ?? '-',
  });

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Health Records', 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Exported ${new Date().toLocaleString()} · ${filteredRecords.length} record(s)`, 14, 22);

    const rows = filteredRecords.map(formatRow).map(r => Object.values(r));
    autoTable(doc, {
      startY: 28,
      head: [['Date', 'Weight', 'Height', 'BP', 'Heart Rate', 'Notes']],
      body: rows,
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 },
    });

    doc.save(`health-records-${Date.now()}.pdf`);
  };

  const exportToExcel = () => {
    const rows = filteredRecords.map(formatRow);
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Health Records');
    XLSX.writeFile(workbook, `health-records-${Date.now()}.xlsx`);
  };

  // Trend data: last 10 readings, each vital scaled independently by Sparkline
  const trendSorted = [...filteredRecords]
    .sort((a, b) => new Date(a.recordedAt) - new Date(b.recordedAt))
    .slice(-10);
  const weightSeries = trendSorted.map(r => r.weight).filter(v => v != null);
  const hrSeries = trendSorted.map(r => r.heartRate).filter(v => v != null);

  return (
    <div className="page-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <h1>Health Records</h1>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => openModal()}>+ Add Vitals</button>
          <button className="btn btn-secondary" onClick={exportToPDF} disabled={filteredRecords.length === 0}>
            Export to PDF
          </button>
          <button className="btn btn-secondary" onClick={exportToExcel} disabled={filteredRecords.length === 0}>
            Export to Excel
          </button>
        </div>
      </div>

      {/* Trend chart */}
      <div className="panel">
        <div className="mini-panel-header">
          <h4>Vitals Trend</h4>
          <span>Last {trendSorted.length} readings</span>
        </div>

        {weightSeries.length < 2 && hrSeries.length < 2 ? (
          <Sparkline points={[]} />
        ) : (
          <>
            <Sparkline
              points={weightSeries}
              secondaryPoints={hrSeries.length >= 2 ? hrSeries : null}
              height={140}
            />
            <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', marginTop: '10px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--primary)', marginRight: 6 }} />
                Weight
              </span>
              {hrSeries.length >= 2 && (
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  <span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: '50%', background: 'var(--color-danger)', marginRight: 6 }} />
                  Heart Rate
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Filters */}
      <div className="panel">
        <div className="filter-bar" style={{ alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Start Date</label>
            <input type="date" className="input-control" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">End Date</label>
            <input type="date" className="input-control" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Select Vitals</label>
            <select className="input-control" value={selectedVital} onChange={e => setSelectedVital(e.target.value)}>
              {VITAL_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
        </div>
      </div>

      {/* Table */}
      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
            {filteredRecords.length} record{filteredRecords.length !== 1 ? 's' : ''} found
            {(appliedFilters.startDate || appliedFilters.endDate) && (
              <>
                {' '}for{' '}
                {appliedFilters.startDate ? new Date(appliedFilters.startDate).toLocaleDateString() : 'the beginning'}
                {' – '}
                {appliedFilters.endDate ? new Date(appliedFilters.endDate).toLocaleDateString() : 'now'}
              </>
            )}
          </p>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th><th>Weight</th><th>Height</th><th>BP</th><th>Heart Rate</th><th>Notes</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedRecords.length === 0 ? (
                <tr><td colSpan="7"><div className="empty-state">No records found.</div></td></tr>
              ) : paginatedRecords.map(record => (
                <tr key={record.id}>
                  <td>{record.recordedAt ? new Date(record.recordedAt).toLocaleString() : '-'}</td>
                  <td>{record.weight ?? '-'}</td>
                  <td>{record.height ?? '-'}</td>
                  <td>{record.bloodPressureSystolic ?? '-'}/{record.bloodPressureDiastolic ?? '-'}</td>
                  <td>{record.heartRate ?? '-'}</td>
                  <td>{record.notes ?? '-'}</td>
                  <td>
                    <button className="btn btn-secondary btn-sm" style={{ marginRight: '8px' }} onClick={() => openModal(record)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(record.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
            Rows per page:
            <select
              className="input-control"
              style={{ width: '70px', padding: '6px 8px' }}
              value={rowsPerPage}
              onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
            >
              {[5, 10, 20].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
            <button className="btn btn-secondary btn-sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '700px', maxWidth: '90%' }}>
            <h2 style={{ marginBottom: '20px', fontSize: '22px', fontWeight: '600' }}>
              {editingId ? 'Edit Health Vitals' : 'New Health Vitals Log'}
            </h2>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Weight (kg)</label>
                  <input type="number" step="0.1" className="input-control" value={weight} onChange={e => setWeight(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Height (cm)</label>
                  <input type="number" step="0.1" className="input-control" value={height} onChange={e => setHeight(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Systolic BP</label>
                  <input type="number" className="input-control" value={bpSystolic} onChange={e => setBpSystolic(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Diastolic BP</label>
                  <input type="number" className="input-control" value={bpDiastolic} onChange={e => setBpDiastolic(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Heart Rate (bpm)</label>
                  <input type="number" className="input-control" value={heartRate} onChange={e => setHeartRate(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Record Date & Time</label>
                  <input type="datetime-local" className="input-control" value={recordedAt} onChange={e => setRecordedAt(e.target.value)} required />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: '16px' }}>
                <label className="form-label">Doctor Notes / Remarks</label>
                <textarea className="input-control" value={notes} onChange={e => setNotes(e.target.value)} rows={4} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingId ? 'Save Changes' : 'Log Vitals'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HealthRecords;