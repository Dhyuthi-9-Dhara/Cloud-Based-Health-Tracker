import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
    consultationService,
    getLoggedUser,
} from '../api';

import Header from '../components/Header';

export default function Consultation() {
    const { consultationId } = useParams();
    const navigate = useNavigate();

    const [consultation, setConsultation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [form, setForm] = useState({
        diagnosis: '',
        prescription: '',
        medicines: '',
        notes: '',
        followUpDays: 5,
    });

    // =========================================================
    // GET LOGGED USER
    // =========================================================

    const user = getLoggedUser();

    const isDoctor =
        user?.role === 'DOCTOR' ||
        user?.role === 'doctor';

    // =========================================================
    // LOAD CONSULTATION
    // =========================================================

    const loadConsultation = async () => {
        if (!consultationId) {
            setError('Consultation ID is missing.');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError('');

            const data =
                await consultationService.getById(
                    consultationId
                );

            console.log(
                'Consultation loaded:',
                data
            );

            setConsultation(data);

            // If consultation already has details,
            // load them into the form.
            setForm({
                diagnosis: data?.diagnosis || '',
                prescription: data?.prescription || '',
                medicines: data?.medicines || '',
                notes: data?.notes || '',
                followUpDays:
                    data?.followUpDays ?? 5,
            });

            // Load chat messages
            if (data?.id) {
                await loadMessages(data.id);
            }
        } catch (err) {
            console.error(
                'Failed to load consultation:',
                err
            );

            console.error(
                'Response:',
                err?.response?.data
            );

            setError(
                'Failed to load consultation.'
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================================
    // LOAD MESSAGES
    // =========================================================

    const loadMessages = async (id) => {
        try {
            const data =
                await consultationService.getMessages(id);

            setMessages(data || []);
        } catch (err) {
            console.error(
                'Failed to load messages:',
                err
            );
        }
    };

    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {
        loadConsultation();
    }, [consultationId]);

    // =========================================================
    // POLL CHAT MESSAGES
    // =========================================================

    useEffect(() => {
        if (!consultation?.id) {
            return;
        }

        const interval = setInterval(() => {
            loadMessages(consultation.id);
        }, 3000);

        return () => {
            clearInterval(interval);
        };
    }, [consultation?.id]);

    // =========================================================
    // SEND MESSAGE
    // =========================================================

    const sendMessage = async () => {
        if (
            !message.trim() ||
            !consultation?.id
        ) {
            return;
        }

        try {
            await consultationService.sendMessage(
                consultation.id,
                {
                    sender: isDoctor
                        ? 'DOCTOR'
                        : 'PATIENT',

                    message: message.trim(),
                }
            );

            setMessage('');

            await loadMessages(
                consultation.id
            );
        } catch (err) {
            console.error(
                'Failed to send message:',
                err
            );

            alert(
                'Failed to send message.'
            );
        }
    };

    // =========================================================
    // HANDLE FORM CHANGE
    // =========================================================

    const handleFormChange = (
        field,
        value
    ) => {
        setForm((previousForm) => ({
            ...previousForm,
            [field]: value,
        }));
    };

    // =========================================================
    // COMPLETE CONSULTATION
    // =========================================================

    const completeConsultation = async () => {
        if (!consultation?.appointment?.id) {
            alert(
                'Appointment information is missing.'
            );
            return;
        }

        if (!form.diagnosis.trim()) {
            alert(
                'Please enter the diagnosis.'
            );
            return;
        }

        if (!form.prescription.trim()) {
            alert(
                'Please enter the prescription.'
            );
            return;
        }

        if (!form.medicines.trim()) {
            alert(
                'Please enter the medicines.'
            );
            return;
        }

        try {
            await consultationService.complete(
                consultation.appointment.id,
                form
            );

            alert(
                'Consultation completed successfully.'
            );

            navigate('/doctor-dashboard');
        } catch (err) {
            console.error(
                'Failed to complete consultation:',
                err
            );

            console.error(
                'Response:',
                err?.response?.data
            );

            alert(
                'Failed to complete consultation.'
            );
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="animate-fade-in">
                <Header title="Doctor Consultation" />

                <div className="page-body">
                    <div className="panel">
                        <p>
                            Loading consultation...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================
    // ERROR
    // =========================================================

    if (error || !consultation) {
        return (
            <div className="animate-fade-in">
                <Header title="Doctor Consultation" />

                <div className="page-body">
                    <div className="panel">
                        <div
                            style={{
                                padding: 20,
                                color: '#dc2626',
                            }}
                        >
                            {error ||
                                'Consultation not found.'}
                        </div>

                        <button
                            className="btn btn-secondary"
                            onClick={() =>
                                navigate(-1)
                            }
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================
    // RENDER
    // =========================================================

    return (
        <div className="animate-fade-in">

            <Header
                title={
                    isDoctor
                        ? 'Doctor Consultation'
                        : 'Patient Consultation'
                }
            />

            <div className="page-body">

                <div className="panel">

                    {/* =================================================
              HEADER
          ================================================= */}

                    <div className="panel-header">

                        <h3>
                            {isDoctor
                                ? 'Patient Consultation'
                                : 'Online Consultation'}
                        </h3>

                    </div>

                    {/* =================================================
              CONSULTATION INFORMATION
          ================================================= */}

                    <div
                        style={{
                            background: '#eff6ff',
                            padding: 16,
                            borderRadius: 10,
                            marginBottom: 16,
                        }}
                    >

                        <strong>
                            Consultation ID:
                        </strong>{' '}

                        {consultation.id}

                        <br />

                        <strong>
                            Appointment ID:
                        </strong>{' '}

                        {consultation.appointment?.id ||
                            'N/A'}

                        <br />

                        <strong>
                            Doctor:
                        </strong>{' '}

                        {consultation.appointment
                            ?.doctorName || 'N/A'}

                        <br />

                        <strong>
                            Patient:
                        </strong>{' '}

                        {consultation.appointment
                            ?.user?.username ||
                            consultation.appointment
                                ?.patient?.username ||
                            'Patient'}

                        <br />

                        <strong>
                            Appointment Time:
                        </strong>{' '}

                        {consultation.appointment
                            ?.appointmentTime
                            ? consultation.appointment
                                .appointmentTime
                                .replace('T', ' ')
                            : 'N/A'}

                    </div>

                    {/* =================================================
              CHAT
          ================================================= */}

                    <h3
                        style={{
                            marginBottom: 12,
                        }}
                    >
                        Consultation Chat
                    </h3>

                    <div
                        style={{
                            height: 300,
                            overflowY: 'auto',
                            border:
                                '1px solid #e5e7eb',
                            borderRadius: 12,
                            padding: 16,
                            marginBottom: 16,
                            background: '#ffffff',
                        }}
                    >

                        {messages.length === 0 ? (

                            <p
                                style={{
                                    color: '#64748b',
                                }}
                            >
                                No messages yet.
                                Start the conversation.
                            </p>

                        ) : (

                            messages.map((msg) => (

                                <div
                                    key={msg.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent:
                                            msg.sender ===
                                                (isDoctor
                                                    ? 'DOCTOR'
                                                    : 'PATIENT')
                                                ? 'flex-end'
                                                : 'flex-start',

                                        marginBottom: 12,
                                    }}
                                >

                                    <div
                                        style={{
                                            background:
                                                msg.sender ===
                                                    (isDoctor
                                                        ? 'DOCTOR'
                                                        : 'PATIENT')
                                                    ? '#2563eb'
                                                    : '#f1f5f9',

                                            color:
                                                msg.sender ===
                                                    (isDoctor
                                                        ? 'DOCTOR'
                                                        : 'PATIENT')
                                                    ? '#ffffff'
                                                    : '#111827',

                                            padding:
                                                '10px 14px',

                                            borderRadius: 12,

                                            maxWidth: '70%',
                                        }}
                                    >

                                        <div
                                            style={{
                                                fontSize: 12,
                                                fontWeight: 600,
                                                marginBottom: 4,
                                            }}
                                        >
                                            {msg.sender}
                                        </div>

                                        <div>
                                            {msg.message}
                                        </div>

                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                    {/* =================================================
              MESSAGE INPUT
          ================================================= */}

                    <div
                        style={{
                            display: 'flex',
                            gap: 12,
                            marginBottom: 24,
                        }}
                    >

                        <input
                            type="text"
                            value={message}
                            onChange={(e) =>
                                setMessage(
                                    e.target.value
                                )
                            }
                            placeholder={
                                isDoctor
                                    ? 'Type a message to the patient...'
                                    : 'Type a message to the doctor...'
                            }
                            style={{
                                flex: 1,
                                padding: 12,
                                borderRadius: 10,
                                border:
                                    '1px solid #d1d5db',
                            }}
                            onKeyDown={(e) => {
                                if (
                                    e.key === 'Enter'
                                ) {
                                    sendMessage();
                                }
                            }}
                        />

                        <button
                            className="btn btn-primary"
                            onClick={sendMessage}
                            disabled={
                                !message.trim()
                            }
                        >
                            Send
                        </button>

                    </div>

                    {/* =================================================
              DOCTOR ONLY - CONSULTATION DETAILS
          ================================================= */}

                    {isDoctor && (
                        <>
                            <h3
                                style={{
                                    marginBottom: 16,
                                }}
                            >
                                Consultation Details
                            </h3>

                            <div
                                style={{
                                    display: 'grid',
                                    gap: 16,
                                }}
                            >

                                {/* Diagnosis */}

                                <textarea
                                    placeholder="Diagnosis"
                                    value={
                                        form.diagnosis
                                    }
                                    onChange={(e) =>
                                        handleFormChange(
                                            'diagnosis',
                                            e.target.value
                                        )
                                    }
                                    rows={3}
                                />

                                {/* Prescription */}

                                <textarea
                                    placeholder="Prescription"
                                    value={
                                        form.prescription
                                    }
                                    onChange={(e) =>
                                        handleFormChange(
                                            'prescription',
                                            e.target.value
                                        )
                                    }
                                    rows={3}
                                />

                                {/* Medicines */}

                                <textarea
                                    placeholder="Medicines"
                                    value={
                                        form.medicines
                                    }
                                    onChange={(e) =>
                                        handleFormChange(
                                            'medicines',
                                            e.target.value
                                        )
                                    }
                                    rows={2}
                                />

                                {/* Notes */}

                                <textarea
                                    placeholder="Doctor Notes"
                                    value={form.notes}
                                    onChange={(e) =>
                                        handleFormChange(
                                            'notes',
                                            e.target.value
                                        )
                                    }
                                    rows={3}
                                />

                                {/* Follow Up */}

                                <input
                                    type="number"
                                    min="0"
                                    placeholder="Follow-up Days"
                                    value={
                                        form.followUpDays
                                    }
                                    onChange={(e) =>
                                        handleFormChange(
                                            'followUpDays',
                                            Number(
                                                e.target.value
                                            )
                                        )
                                    }
                                />

                                {/* Complete */}

                                <button
                                    className="btn btn-success"
                                    onClick={
                                        completeConsultation
                                    }
                                >
                                    Complete Consultation
                                </button>

                            </div>
                        </>
                    )}

                </div>

            </div>

        </div>
    );
}