import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    appointmentService,
    consultationService,
    getLoggedUser,
} from '../api';

import Header from '../components/Header';

export default function DoctorDashboard() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    // =========================================================
    // FETCH DOCTOR APPOINTMENTS
    // =========================================================

    const fetchAppointments = async () => {
        setLoading(true);

        try {
            const user = getLoggedUser();

            if (!user) {
                console.error('Doctor session not found');
                setAppointments([]);
                return;
            }

            const data =
                await appointmentService.getDoctorAppointments(
                    user.username
                );

            setAppointments(data || []);
        } catch (err) {
            console.error(
                'Failed to load appointments:',
                err
            );

            setAppointments([]);
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
        fetchAppointments();
    }, []);

    // =========================================================
    // APPROVE APPOINTMENT
    // =========================================================

    const approveAppointment = async (id) => {
        try {
            await appointmentService.approve(id);

            await fetchAppointments();
        } catch (err) {
            console.error(
                'Failed to approve appointment:',
                err
            );

            alert(
                'Failed to approve appointment.'
            );
        }
    };

    // =========================================================
    // CANCEL APPOINTMENT
    // =========================================================

    const cancelAppointment = async (app) => {
        if (
            !window.confirm(
                'Cancel this appointment?'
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

            alert(
                'Failed to cancel appointment.'
            );
        }
    };

    // =========================================================
    // START CONSULTATION
    // =========================================================

    const startConsultation = async (appointmentId) => {
        try {
            console.log(
                'Starting consultation for appointment:',
                appointmentId
            );

            // IMPORTANT:
            // Send APPOINTMENT ID to backend.
            //
            // Backend will create/find the consultation
            // and return the actual CONSULTATION ID.

            const consultation =
                await consultationService.start(
                    appointmentId
                );

            console.log(
                'Consultation created/found:',
                consultation
            );

            if (!consultation || !consultation.id) {
                console.error(
                    'Backend did not return consultation ID:',
                    consultation
                );

                alert(
                    'Failed to start consultation. Consultation ID was not returned.'
                );

                return;
            }

            // IMPORTANT:
            // Navigate using CONSULTATION ID,
            // NOT appointment ID.

            navigate(
                `/consultation/${consultation.id}`
            );
        } catch (err) {
            console.error(
                'Failed to start consultation:',
                err
            );

            if (err.response) {
                console.error(
                    'Response status:',
                    err.response.status
                );

                console.error(
                    'Response data:',
                    err.response.data
                );
            }

            alert(
                'Failed to start consultation.'
            );
        }
    };

    // =========================================================
    // COMPLETE APPOINTMENT
    // =========================================================

    const completeAppointment = async (app) => {
        if (
            !window.confirm(
                'Mark this consultation as completed?'
            )
        ) {
            return;
        }

        try {
            await appointmentService.update(
                app.id,
                {
                    ...app,
                    status: 'COMPLETED',
                }
            );

            await fetchAppointments();
        } catch (err) {
            console.error(
                'Failed to complete consultation:',
                err
            );

            alert(
                'Failed to complete consultation.'
            );
        }
    };

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div className="animate-fade-in">

            <Header title="Doctor Dashboard" />

            <div className="page-body">

                <div className="panel">

                    {/* =================================================
                        HEADER
                    ================================================= */}

                    <div className="panel-header">

                        <h3>
                            My Appointment Requests
                        </h3>

                    </div>

                    {/* =================================================
                        LOADING
                    ================================================= */}

                    {loading ? (

                        <p>
                            Loading appointments...
                        </p>

                    ) : appointments.length === 0 ? (

                        <p>
                            No appointments assigned to you.
                        </p>

                    ) : (

                        <table className="custom-table">

                            <thead>

                                <tr>

                                    <th>
                                        Patient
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

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {appointments.map((app) => (

                                    <tr key={app.id}>

                                        {/* Patient */}

                                        <td>
                                            {app.user?.username ||
                                                app.username ||
                                                'Patient'}
                                        </td>

                                        {/* Date & Time */}

                                        <td>
                                            {app.appointmentTime
                                                ? app.appointmentTime.replace(
                                                    'T',
                                                    ' '
                                                )
                                                : 'N/A'}
                                        </td>

                                        {/* Reason */}

                                        <td>
                                            {app.reason || 'N/A'}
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

                                        <td>

                                            {/* =========================
                                                SCHEDULED
                                            ========================= */}

                                            {app.status ===
                                                'SCHEDULED' && (

                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            gap: '8px',
                                                        }}
                                                    >

                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() =>
                                                                approveAppointment(
                                                                    app.id
                                                                )
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="btn btn-danger btn-sm"
                                                            onClick={() =>
                                                                cancelAppointment(
                                                                    app
                                                                )
                                                            }
                                                        >
                                                            Cancel
                                                        </button>

                                                    </div>
                                                )}

                                            {/* =========================
                                                APPROVED
                                            ========================= */}

                                            {app.status ===
                                                'APPROVED' && (

                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            gap: '8px',
                                                        }}
                                                    >

                                                        <button
                                                            className="btn btn-success btn-sm"
                                                            onClick={() =>
                                                                startConsultation(
                                                                    app.id
                                                                )
                                                            }
                                                        >
                                                            Start Consultation
                                                        </button>

                                                        <button
                                                            className="btn btn-secondary btn-sm"
                                                            onClick={() =>
                                                                completeAppointment(
                                                                    app
                                                                )
                                                            }
                                                        >
                                                            Complete
                                                        </button>

                                                    </div>
                                                )}

                                            {/* =========================
                                                COMPLETED
                                            ========================= */}

                                            {app.status ===
                                                'COMPLETED' && (

                                                    <span
                                                        style={{
                                                            color: 'green',
                                                            fontWeight: '600',
                                                        }}
                                                    >
                                                        Consultation Completed
                                                    </span>
                                                )}

                                            {/* =========================
                                                CANCELLED
                                            ========================= */}

                                            {app.status ===
                                                'CANCELLED' && (

                                                    <span
                                                        style={{
                                                            color: 'red',
                                                            fontWeight: '600',
                                                        }}
                                                    >
                                                        Cancelled
                                                    </span>
                                                )}

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    )}

                </div>

            </div>

        </div>
    );
}