import { Edit2, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  appointmentService,
  consultationService,
  doctorRecommendationService,
  doctorService,
} from '../api';

import Header from '../components/Header';

export default function Appointments() {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // =========================================================
  // BOOKING FORM VISIBILITY
  // =========================================================

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // =========================================================
  // FORM FIELDS
  // =========================================================

  const [doctorName, setDoctorName] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [reason, setReason] = useState('');
  const [consultationType, setConsultationType] =
    useState('ONLINE');

  // =========================================================
  // RECOMMENDED DOCTOR
  // =========================================================

  const [recommendedDoctor, setRecommendedDoctor] =
    useState(null);

  // =========================================================
  // REASON COMPLETED
  // =========================================================

  const [reasonCompleted, setReasonCompleted] =
    useState(false);

  // =========================================================
  // RECOMMENDATION LOADING
  // =========================================================

  const [recommendationLoading, setRecommendationLoading] =
    useState(false);

  // =========================================================
  // FORMAT SPECIALIZATION
  // =========================================================

  const formatSpecialization = (specialization) => {
    if (!specialization) {
      return '';
    }

    return specialization
      .toLowerCase()
      .split('_')
      .map(
        (word) =>
          word.charAt(0).toUpperCase() +
          word.slice(1)
      )
      .join(' ');
  };

  // =========================================================
  // GET DOCTOR DISPLAY NAME
  // =========================================================

  const getDoctorDisplayName = (doctor) => {
    if (!doctor) {
      return 'Doctor';
    }

    if (doctor.displayName) {
      return doctor.displayName;
    }

    if (doctor.username) {
      let name = doctor.username;

      if (name.toLowerCase().startsWith('dr_')) {
        name = name.substring(3);
      }

      name = name.replace(/_/g, ' ');

      name = name
        .split(' ')
        .filter(Boolean)
        .map(
          (word) =>
            word.charAt(0).toUpperCase() +
            word.slice(1).toLowerCase()
        )
        .join(' ');

      return `Dr. ${name}`;
    }

    return 'Doctor';
  };

  // =========================================================
  // LOCAL DATETIME HELPER
  // =========================================================

  const getLocalDateTimeValue = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset();

    return new Date(now.getTime() - offset * 60000)
      .toISOString()
      .slice(0, 16);
  };

  // =========================================================
  // FETCH DOCTORS
  // =========================================================

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.list();

      setDoctors(data || []);
    } catch (err) {
      console.error(
        'Failed to load doctors:',
        err
      );

      setDoctors([]);
    }
  };

  // =========================================================
  // SMART DOCTOR RECOMMENDATION
  // =========================================================

  const recommendDoctor = async (symptoms) => {
    if (
      !symptoms ||
      symptoms.trim().length < 3
    ) {
      setRecommendedDoctor(null);
      setDoctorName('');
      setRecommendationLoading(false);
      return;
    }

    try {
      setRecommendationLoading(true);

      const doctor =
        await doctorRecommendationService.recommend(
          symptoms.trim()
        );

      if (doctor) {
        setRecommendedDoctor(doctor);

        if (doctor.username) {
          setDoctorName(doctor.username);
        } else {
          setDoctorName('');
        }
      } else {
        setRecommendedDoctor(null);
        setDoctorName('');
      }
    } catch (err) {
      console.error(
        'Doctor recommendation failed:',
        err
      );

      setRecommendedDoctor(null);
      setDoctorName('');
    } finally {
      setRecommendationLoading(false);
    }
  };

  // =========================================================
  // FETCH PATIENT APPOINTMENTS
  // =========================================================

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await appointmentService.list();

      setAppointments(
        data
          ? [...data].sort(
            (a, b) =>
              new Date(a.appointmentTime) -
              new Date(b.appointmentTime)
          )
          : []
      );
    } catch (err) {
      console.error(
        'Failed to load appointments:',
        err
      );

      setError(
        'Failed to retrieve appointments. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // INITIAL LOAD
  // =========================================================

  useEffect(() => {
    fetchDoctors();
    fetchAppointments();
  }, []);

  // =========================================================
  // JOIN CONSULTATION
  // =========================================================

  const joinConsultation = async (appointmentId) => {
    try {
      console.log(
        'Checking consultation for appointment:',
        appointmentId
      );

      const consultation =
        await consultationService.getByAppointment(
          appointmentId
        );

      console.log(
        'Consultation found:',
        consultation
      );

      if (
        !consultation ||
        !consultation.id
      ) {
        alert(
          'Consultation is not available yet. Please wait for the doctor to start the consultation.'
        );

        return;
      }

      navigate(
        `/patient-consultation/${consultation.id}`
      );
    } catch (err) {
      console.error(
        'Failed to find consultation:',
        err
      );

      if (err.response?.status === 404) {
        alert(
          'Consultation is not available yet. Please wait for the doctor to start the consultation.'
        );
      } else {
        alert(
          'Failed to join consultation. Please try again.'
        );
      }
    }
  };

  // =========================================================
  // VIEW COMPLETED CONSULTATION
  // =========================================================

  const viewCompletedConsultation = async (
    appointmentId
  ) => {
    try {
      const consultation =
        await consultationService.getByAppointment(
          appointmentId
        );

      if (!consultation?.id) {
        alert(
          'Consultation details are not available.'
        );

        return;
      }

      navigate(
        `/patient-consultation/${consultation.id}`
      );
    } catch (err) {
      console.error(
        'Failed to open completed consultation:',
        err
      );

      alert(
        'Failed to open consultation details.'
      );
    }
  };

  // =========================================================
  // OPEN ADD APPOINTMENT FORM
  // =========================================================

  const openAddModal = () => {
    setEditingId(null);

    setReason('');
    setReasonCompleted(false);

    setDoctorName('');
    setAppointmentTime('');
    setRecommendedDoctor(null);

    setConsultationType('ONLINE');

    setRecommendationLoading(false);

    setError('');

    setIsModalOpen(true);
  };

  // =========================================================
  // OPEN EDIT APPOINTMENT FORM
  // =========================================================

  const openEditModal = (app) => {
    setEditingId(app.id);

    setDoctorName(
      app.doctorName || ''
    );

    const dateStr = app.appointmentTime
      ? app.appointmentTime.substring(0, 16)
      : '';

    setAppointmentTime(dateStr);

    setReason(app.reason || '');

    setReasonCompleted(true);

    setRecommendedDoctor(null);

    setConsultationType(
      app.consultationType || 'ONLINE'
    );

    setRecommendationLoading(false);

    setError('');

    setIsModalOpen(true);
  };

  // =========================================================
  // CLOSE BOOKING FORM
  // =========================================================

  const closeBookingForm = () => {
    setIsModalOpen(false);
    setEditingId(null);

    setReason('');
    setReasonCompleted(false);

    setDoctorName('');
    setAppointmentTime('');
    setRecommendedDoctor(null);

    setConsultationType('ONLINE');

    setRecommendationLoading(false);
  };

  // =========================================================
  // HANDLE REASON CHANGE
  // =========================================================

  const handleReasonChange = (e) => {
    const value = e.target.value;

    setReason(value);

    setReasonCompleted(false);

    if (!value.trim()) {
      setDoctorName('');
      setRecommendedDoctor(null);
      setAppointmentTime('');
      setConsultationType('ONLINE');
      setRecommendationLoading(false);

      return;
    }

    recommendDoctor(value);
  };

  // =========================================================
  // HANDLE REASON BLUR
  // =========================================================

  const handleReasonBlur = async () => {
    if (reason.trim().length === 0) {
      setReasonCompleted(false);
      return;
    }

    if (!recommendedDoctor) {
      await recommendDoctor(reason);
    }

    setReasonCompleted(true);
  };

  // =========================================================
  // SUBMIT APPOINTMENT
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');

    // =====================================================
    // VALIDATE REASON
    // =====================================================

    if (!reason.trim()) {
      setError(
        'Please enter your reason for visit or symptoms.'
      );

      return;
    }

    // =====================================================
    // VALIDATE AUTOMATICALLY SELECTED DOCTOR
    // =====================================================

    if (!doctorName) {
      setError(
        'We could not find a suitable doctor for your reason. Please describe your symptoms clearly.'
      );

      return;
    }

    // =====================================================
    // VALIDATE APPOINTMENT TIME
    // =====================================================

    if (!appointmentTime) {
      setError(
        'Please select an appointment date and time.'
      );

      return;
    }

    // =====================================================
    // APPOINTMENT PAYLOAD
    // =====================================================

    const payload = {
      doctorName,
      appointmentTime,
      reason: reason.trim(),
      consultationType,
      status: 'SCHEDULED',
    };

    console.log(
      'Submitting appointment:',
      payload
    );

    try {
      if (editingId) {
        await appointmentService.update(
          editingId,
          payload
        );
      } else {
        await appointmentService.create(
          payload
        );
      }

      closeBookingForm();

      await fetchAppointments();
    } catch (err) {
      // =====================================================
      // DETAILED ERROR INFORMATION
      // =====================================================

      console.error(
        'Failed to save appointment:',
        err
      );

      console.error(
        'Backend response:',
        err.response?.data
      );

      console.error(
        'Backend status:',
        err.response?.status
      );

      console.error(
        'Backend headers:',
        err.response?.headers
      );

      setError(
        err.response?.data?.message ||
        err.response?.data ||
        'Failed to save appointment. Please check input formats.'
      );
    }
  };

  // =========================================================
  // CANCEL APPOINTMENT
  // =========================================================

  const handleCancelAppointment = async (app) => {
    if (
      !window.confirm(
        'Are you sure you want to cancel this appointment?'
      )
    ) {
      return;
    }

    try {
      await appointmentService.update(
        app.id,
        {
          ...app,
          status: 'CANCELLED',
        }
      );

      await fetchAppointments();
    } catch (err) {
      console.error(
        'Failed to cancel appointment:',
        err
      );

      setError(
        'Failed to cancel appointment.'
      );
    }
  };

  // =========================================================
  // FORM READY CHECK
  // =========================================================

  const isFormReady =
    reasonCompleted &&
    reason.trim().length > 0 &&
    doctorName &&
    appointmentTime &&
    consultationType;

  // =========================================================
  // GET DOCTOR FROM LOADED DOCTORS
  // =========================================================

  const findDoctorByUsername = (username) => {
    if (!username) {
      return null;
    }

    return doctors.find(
      (doctor) =>
        doctor.username === username
    );
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="animate-fade-in">

      <Header title="My Appointments" />

      <div className="page-body">

        {error && (
          <div className="error-banner">
            {error}
          </div>
        )}

        <div className="panel">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="panel-header">

            <h3>
              Scheduled Consultations
            </h3>

            {!isModalOpen && (
              <button
                className="btn btn-primary"
                onClick={openAddModal}
              >
                <Plus size={16} />
                Book Appointment
              </button>
            )}

          </div>

          {/* =================================================
              INLINE BOOK / EDIT APPOINTMENT FORM
          ================================================= */}

          {isModalOpen && (

            <div
              style={{
                marginTop: '20px',
                marginBottom: '25px',
                padding: '24px',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                background: '#ffffff',
              }}
            >

              {/* FORM HEADER */}

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '20px',
                }}
              >

                <h3
                  style={{
                    margin: 0,
                  }}
                >
                  {editingId
                    ? 'Reschedule Appointment'
                    : 'Book Consultation'}
                </h3>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={closeBookingForm}
                  title="Close"
                >
                  <X size={18} />
                </button>

              </div>

              <form onSubmit={handleSubmit}>

                {/* =================================================
                    1. REASON / SYMPTOMS
                ================================================= */}

                <div className="form-group">

                  <label>
                    Reason for Visit / Symptoms
                  </label>

                  <textarea
                    className="input-control"
                    value={reason}
                    onChange={handleReasonChange}
                    onBlur={handleReasonBlur}
                    placeholder="Describe your symptoms, for example: chest pain, skin rash, headache..."
                    rows={4}
                  />

                  {/* =================================================
                      RECOMMENDATION LOADING
                  ================================================= */}

                  {recommendationLoading && (

                    <div
                      style={{
                        marginTop: '8px',
                        fontSize: '13px',
                        color: '#64748b',
                      }}
                    >
                      Finding the appropriate doctor...
                    </div>

                  )}

                  {/* =================================================
                      AUTOMATICALLY RECOMMENDED DOCTOR
                  ================================================= */}

                  {recommendedDoctor && (

                    <div
                      style={{
                        marginTop: '10px',
                        padding: '14px',
                        borderRadius: '8px',
                        background: '#f0f9ff',
                        border: '1px solid #0ea5e9',
                      }}
                    >

                      <div
                        style={{
                          fontSize: '13px',
                          color: '#0369a1',
                          marginBottom: '5px',
                          fontWeight: '600',
                        }}
                      >
                        Doctor automatically selected
                      </div>

                      <strong
                        style={{
                          fontSize: '16px',
                        }}
                      >
                        {getDoctorDisplayName(
                          recommendedDoctor
                        )}
                      </strong>

                      {recommendedDoctor.specialization && (

                        <div
                          style={{
                            marginTop: '4px',
                            fontSize: '13px',
                            color: '#475569',
                          }}
                        >
                          {formatSpecialization(
                            recommendedDoctor.specialization
                          )}
                        </div>

                      )}

                      <div
                        style={{
                          marginTop: '8px',
                          fontSize: '13px',
                          color: '#475569',
                        }}
                      >
                        Based on the reason you entered,
                        this doctor has been automatically
                        selected for your consultation.
                      </div>

                    </div>

                  )}

                  {/* =================================================
                      NO DOCTOR FOUND
                  ================================================= */}

                  {!recommendationLoading &&
                    reason.trim().length >= 3 &&
                    reasonCompleted &&
                    !recommendedDoctor && (

                      <div
                        style={{
                          marginTop: '10px',
                          padding: '12px',
                          borderRadius: '8px',
                          background: '#fff7ed',
                          border: '1px solid #fb923c',
                          color: '#9a3412',
                        }}
                      >
                        We could not identify a suitable
                        doctor. Please describe your
                        symptoms in more detail.
                      </div>

                    )}

                </div>

                {/* =================================================
                    REMAINING OPTIONS
                ================================================= */}

                {reasonCompleted && (

                  <>

                    {/* =================================================
                        2. AUTOMATIC DOCTOR
                    ================================================= */}

                    {recommendedDoctor && (

                      <div className="form-group">

                        <label>
                          Assigned Doctor
                        </label>

                        <div
                          className="input-control"
                          style={{
                            background: '#f8fafc',
                            cursor: 'not-allowed',
                            display: 'flex',
                            alignItems: 'center',
                            minHeight: '42px',
                          }}
                        >

                          {getDoctorDisplayName(
                            recommendedDoctor
                          )}

                          {recommendedDoctor.specialization && (

                            <span
                              style={{
                                marginLeft: '8px',
                                color: '#64748b',
                                fontSize: '13px',
                              }}
                            >
                              (
                              {formatSpecialization(
                                recommendedDoctor.specialization
                              )}
                              )
                            </span>

                          )}

                        </div>

                      </div>

                    )}

                    {/* =================================================
                        3. CONSULTATION TYPE
                    ================================================= */}

                    <div className="form-group">

                      <label>
                        Consultation Type
                      </label>

                      <select
                        className="input-control"
                        value={consultationType}
                        onChange={(e) =>
                          setConsultationType(
                            e.target.value
                          )
                        }
                      >

                        <option value="ONLINE">
                          Online Consultation
                        </option>

                        <option value="OFFLINE">
                          Offline Consultation
                        </option>

                      </select>

                    </div>

                    {/* =================================================
                        4. APPOINTMENT TIME
                    ================================================= */}

                    <div className="form-group">

                      <label>
                        Appointment Time
                      </label>

                      <input
                        type="datetime-local"
                        className="input-control"
                        value={appointmentTime}
                        min={getLocalDateTimeValue()}
                        onChange={(e) =>
                          setAppointmentTime(
                            e.target.value
                          )
                        }
                      />

                    </div>

                    {/* =================================================
                        FORM BUTTONS
                    ================================================= */}

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: '12px',
                        marginTop: '20px',
                      }}
                    >

                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={closeBookingForm}
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={!isFormReady}
                      >
                        {editingId
                          ? 'Reschedule'
                          : 'Book Consultation'}
                      </button>

                    </div>

                  </>

                )}

              </form>

            </div>

          )}

          {/* =================================================
              EXISTING APPOINTMENTS
          ================================================= */}

          {loading ? (

            <div className="loading-spinner"></div>

          ) : appointments.length === 0 ? (

            <div className="empty-state">

              <p>
                No appointments scheduled.
              </p>

            </div>

          ) : (

            <div className="table-responsive">

              <table className="custom-table">

                <thead>

                  <tr>

                    <th>
                      Doctor
                    </th>

                    <th>
                      Date & Time
                    </th>

                    <th>
                      Reason
                    </th>

                    <th>
                      Type
                    </th>

                    <th>
                      Status
                    </th>

                    <th
                      style={{
                        textAlign: 'right',
                      }}
                    >
                      Actions
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {appointments.map((app) => {

                    const doctor =
                      findDoctorByUsername(
                        app.doctorName
                      );

                    const doctorDisplayName =
                      doctor
                        ? getDoctorDisplayName(
                          doctor
                        )
                        : app.doctorName
                          ? app.doctorName
                          : 'Doctor';

                    const doctorSpecialization =
                      doctor
                        ? formatSpecialization(
                          doctor.specialization
                        )
                        : '';

                    return (

                      <tr key={app.id}>

                        {/* Doctor */}

                        <td>

                          <div>

                            <strong>
                              {doctorDisplayName}
                            </strong>

                            {doctorSpecialization && (

                              <div
                                style={{
                                  fontSize: '12px',
                                  opacity: 0.7,
                                  marginTop: '3px',
                                }}
                              >
                                {doctorSpecialization}
                              </div>

                            )}

                          </div>

                        </td>

                        {/* Date & Time */}

                        <td>

                          {app.appointmentTime
                            ? app.appointmentTime.replace(
                              'T',
                              ' '
                            )
                            : ''}

                        </td>

                        {/* Reason */}

                        <td>
                          {app.reason}
                        </td>

                        {/* Type */}

                        <td>
                          {app.consultationType ||
                            'ONLINE'}
                        </td>

                        {/* Status */}

                        <td>
                          {app.status}
                        </td>

                        {/* Actions */}

                        <td
                          style={{
                            textAlign: 'right',
                          }}
                        >

                          {/* APPROVED */}

                          {app.status ===
                            'APPROVED' ? (

                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() =>
                                joinConsultation(
                                  app.id
                                )
                              }
                            >
                              Join Consultation
                            </button>

                          ) : app.status ===
                            'COMPLETED' ? (

                            /* COMPLETED */

                            <button
                              className="btn btn-sm"
                              style={{
                                backgroundColor: '#16a34a',
                                color: '#ffffff',
                                border: 'none',
                              }}
                              onClick={() =>
                                viewCompletedConsultation(
                                  app.id
                                )
                              }
                            >
                              View Consultation
                            </button>

                          ) : app.status ===
                            'CANCELLED' ? (

                            /* CANCELLED */

                            <span
                              style={{
                                color: 'red',
                                fontWeight: '600',
                              }}
                            >
                              Cancelled
                            </span>

                          ) : (

                            /* SCHEDULED / OTHER */

                            <>

                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() =>
                                  openEditModal(
                                    app
                                  )
                                }
                                title="Edit appointment"
                              >
                                <Edit2
                                  size={12}
                                />
                              </button>

                              <button
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  handleCancelAppointment(
                                    app
                                  )
                                }
                              >
                                Cancel
                              </button>

                            </>

                          )}

                        </td>

                      </tr>

                    );

                  })}

                </tbody>

              </table>

            </div>

          )}

        </div>

      </div>

    </div>
  );
}