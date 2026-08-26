import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Edit2, FileText, Filter, FolderPlus, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { reportService } from '../api';
import Header from '../components/Header';

export default function MedicalReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [appliedFilters, setAppliedFilters] = useState({ startDate: '', endDate: '' });

  // Pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Form Fields
  const [reportName, setReportName] = useState('');
  const [laboratoryName, setLaboratoryName] = useState('');
  const [testDate, setTestDate] = useState('');
  const [resultStatus, setResultStatus] = useState('NORMAL');
  const [notes, setNotes] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await reportService.list();
      const sorted = data ? [...data].sort((a, b) => new Date(b.testDate) - new Date(a.testDate)) : [];
      setReports(sorted);
    } catch (err) {
      console.error("Failed to load reports:", err);
      setError("Failed to retrieve medical reports. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Search + status filter (live) combined with applied date range
  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      const matchesSearch = !searchQuery.trim() ||
        (r.reportName && r.reportName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (r.laboratoryName && r.laboratoryName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesStatus = !statusFilter || r.resultStatus === statusFilter;

      const recDate = r.testDate ? new Date(r.testDate) : null;
      const matchesStart = !appliedFilters.startDate || !recDate || recDate >= new Date(appliedFilters.startDate);
      const matchesEnd = !appliedFilters.endDate || !recDate || recDate <= new Date(appliedFilters.endDate + 'T23:59:59');

      return matchesSearch && matchesStatus && matchesStart && matchesEnd;
    });
  }, [reports, searchQuery, statusFilter, appliedFilters]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / rowsPerPage));
  const paginatedReports = filteredReports.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const applyFilters = () => {
    setAppliedFilters({ startDate, endDate });
    setPage(1);
  };

  const openAddModal = () => {
    setEditingId(null);
    setReportName('');
    setLaboratoryName('');
    setTestDate(new Date().toISOString().substring(0, 10));
    setResultStatus('NORMAL');
    setNotes('');
    setAttachmentUrl('');
    setIsModalOpen(true);
  };

  const openEditModal = (rep) => {
    setEditingId(rep.id);
    setReportName(rep.reportName || '');
    setLaboratoryName(rep.laboratoryName || '');
    setTestDate(rep.testDate ? rep.testDate.substring(0, 10) : '');
    setResultStatus(rep.resultStatus || 'NORMAL');
    setNotes(rep.notes || '');
    setAttachmentUrl(rep.attachmentUrl || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      reportName,
      laboratoryName,
      testDate: new Date(testDate).toISOString(),
      resultStatus,
      notes,
      attachmentUrl: attachmentUrl || 'https://healthcloud.org/attachments/report-sample.pdf'
    };

    try {
      if (editingId) {
        await reportService.update(editingId, payload);
      } else {
        await reportService.create(payload);
      }
      setIsModalOpen(false);
      fetchReports();
    } catch (err) {
      console.error("Failed to save report:", err);
      setError("Failed to save medical report.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medical report?")) {
      return;
    }
    try {
      await reportService.delete(id);
      fetchReports();
    } catch (err) {
      console.error("Failed to delete report:", err);
      setError("Failed to delete report.");
    }
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Medical Reports & Lab Results', 14, 16);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Exported ${new Date().toLocaleString()} · ${filteredReports.length} report(s)`, 14, 22);

    const rows = filteredReports.map(r => [
      r.reportName,
      r.testDate ? new Date(r.testDate).toLocaleDateString() : '-',
      r.laboratoryName || '-',
      r.resultStatus || '-',
      r.notes || '-',
    ]);

    autoTable(doc, {
      startY: 28,
      head: [['Report Name', 'Date', 'Laboratory', 'Status', 'Notes']],
      body: rows,
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 },
    });

    doc.save(`medical-reports-${Date.now()}.pdf`);
  };

  const exportToExcel = () => {
    const rows = filteredReports.map(r => ({
      'Report Name': r.reportName,
      'Date': r.testDate ? new Date(r.testDate).toLocaleDateString() : '-',
      'Laboratory': r.laboratoryName || '-',
      'Status': r.resultStatus || '-',
      'Notes': r.notes || '-',
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Medical Reports');
    XLSX.writeFile(workbook, `medical-reports-${Date.now()}.xlsx`);
  };

  return (
    <div className="animate-fade-in">
      <Header title="Medical Reports & Lab Results" />
      <div className="page-body">
        {error && <div className="error-banner">{error}</div>}

        <div className="panel">
          <div className="panel-header">
            <h3 style={{ fontSize: '18px' }}>Report Library</h3>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="btn btn-primary" onClick={openAddModal}>
                <Plus size={16} /> Add Report
              </button>
              <button className="btn btn-secondary" onClick={exportToPDF} disabled={filteredReports.length === 0}>
                Export to PDF
              </button>
              <button className="btn btn-secondary" onClick={exportToExcel} disabled={filteredReports.length === 0}>
                Export to Excel
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="filter-bar" style={{ marginBottom: '12px' }}>
            <div className="search-wrapper" style={{ display: 'flex', alignItems: 'center' }}>
              <Search size={16} style={{ color: 'var(--text-light)', position: 'absolute', left: '12px' }} />
              <input
                type="text"
                className="input-control"
                style={{ paddingLeft: '36px' }}
                placeholder="Search by report name or lab..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Date range + status filters */}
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
              <label className="form-label">Result Status</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <Filter size={16} style={{ color: 'var(--text-light)' }} />
                <select
                  className="input-control"
                  style={{ width: '160px' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Results</option>
                  <option value="NORMAL">Normal</option>
                  <option value="ABNORMAL">Abnormal</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
            </div>
            <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
          </div>

          {loading ? (
            <div className="loading-spinner"></div>
          ) : filteredReports.length === 0 ? (
            <div className="empty-state">
              <FolderPlus size={48} style={{ color: 'var(--primary-glow)', marginBottom: '12px' }} />
              <p style={{ fontWeight: '600', color: 'var(--text-main)' }}>No medical reports found matching your criteria.</p>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>
                Haven't added any reports yet? Click{' '}
                <button
                  onClick={openAddModal}
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '600', cursor: 'pointer', padding: 0 }}
                >
                  + Add Report
                </button>{' '}
                to upload your first document.
              </p>
            </div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Report Name</th>
                      <th>Date</th>
                      <th>Laboratory</th>
                      <th>Status</th>
                      <th>Notes</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedReports.map((rep) => (
                      <tr key={rep.id}>
                        <td style={{ fontWeight: '600' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <FileText size={18} style={{ color: 'var(--primary)' }} />
                            <span>{rep.reportName}</span>
                          </div>
                        </td>
                        <td>{new Date(rep.testDate).toLocaleDateString()}</td>
                        <td>{rep.laboratoryName}</td>
                        <td>
                          <span className={`badge ${rep.resultStatus === 'NORMAL' ? 'badge-success' :
                            rep.resultStatus === 'ABNORMAL' ? 'badge-warning' : 'badge-danger'
                            }`}>
                            {rep.resultStatus}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '13px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={rep.notes}>
                          {rep.notes || '—'}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(rep)} title="Edit Report">
                              <Edit2 size={12} />
                            </button>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(rep.id)} title="Delete Report">
                              <Trash2 size={12} />
                            </button>
                          </div>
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
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Report Modal (unchanged) */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
          <div className="panel animate-fade-in" style={{ width: '100%', maxWidth: '500px', margin: '16px' }}>
            <div className="panel-header">
              <h3 style={{ fontSize: '18px' }}>{editingId ? 'Edit Medical Report' : 'Add Medical Report'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Report / Test Name</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Complete Blood Count (CBC)"
                  value={reportName}
                  onChange={(e) => setReportName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Laboratory / Clinic</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="e.g. Quest Diagnostics"
                  value={laboratoryName}
                  onChange={(e) => setLaboratoryName(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Test Date</label>
                  <input
                    type="date"
                    className="input-control"
                    value={testDate}
                    onChange={(e) => setTestDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Result Status</label>
                  <select
                    className="input-control"
                    value={resultStatus}
                    onChange={(e) => setResultStatus(e.target.value)}
                    required
                  >
                    <option value="NORMAL">Normal</option>
                    <option value="ABNORMAL">Abnormal</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Report Attachment URL (Mock)</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="https://..."
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label className="form-label">Report Summary / Doctor Notes</label>
                <textarea
                  className="input-control"
                  placeholder="Summary of lab values, recommendations..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Save Changes' : 'Add Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}