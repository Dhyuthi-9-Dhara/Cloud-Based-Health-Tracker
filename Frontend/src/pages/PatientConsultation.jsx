import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { consultationService } from '../api';
import Header from '../components/Header';

export default function PatientConsultation() {
    const { consultationId } = useParams();
    const navigate = useNavigate();

    const [consultation, setConsultation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState('');

    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    // =========================================================
    // LOAD CONSULTATION DETAILS
    // =========================================================

    const loadConsultation = async () => {
        try {
            const data =
                await consultationService.getById(
                    consultationId
                );

            setConsultation(data);
        } catch (err) {
            console.error(
                'Failed to load consultation:',
                err
            );
        }
    };

    // =========================================================
    // LOAD MESSAGES
    // =========================================================

    const loadMessages = async () => {
        try {
            const data =
                await consultationService.getMessages(
                    consultationId
                );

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
        const loadData = async () => {
            setLoading(true);

            await Promise.all([
                loadConsultation(),
                loadMessages(),
            ]);

            setLoading(false);
        };

        loadData();

        const interval = setInterval(() => {
            loadConsultation();
            loadMessages();
        }, 3000);

        return () => clearInterval(interval);
    }, [consultationId]);

    // =========================================================
    // SEND MESSAGE
    // =========================================================

    const sendMessage = async () => {
        if (!message.trim()) {
            return;
        }

        try {
            setSending(true);

            await consultationService.sendMessage(
                consultationId,
                {
                    sender: 'PATIENT',
                    message: message.trim(),
                }
            );

            setMessage('');

            await loadMessages();
        } catch (err) {
            console.error(
                'Failed to send message:',
                err
            );

            alert(
                'Failed to send message. Please try again.'
            );
        } finally {
            setSending(false);
        }
    };

    // =========================================================
    // ENTER KEY
    // =========================================================

    const handleKeyDown = (e) => {
        if (
            e.key === 'Enter' &&
            !e.shiftKey
        ) {
            e.preventDefault();
            sendMessage();
        }
    };

    // =========================================================
    // LOADING
    // =========================================================

    if (loading) {
        return (
            <div className="animate-fade-in">
                <Header title="Consultation" />

                <div className="page-body">
                    <div className="panel">
                        <div className="loading-spinner"></div>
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

            <Header title="Consultation" />

            <div className="page-body">

                {/* =================================================
                    CONSULTATION DETAILS
                ================================================= */}

                {consultation && (
                    <div
                        className="panel"
                        style={{
                            marginBottom: '20px',
                        }}
                    >

                        <div className="panel-header">
                            <h3>
                                Consultation Details
                            </h3>

                            {consultation.appointment?.status ===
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
                        </div>

                        {/* Diagnosis */}

                        <div
                            style={{
                                marginBottom: '16px',
                            }}
                        >
                            <strong>
                                Diagnosis
                            </strong>

                            <div
                                style={{
                                    marginTop: '6px',
                                    padding: '12px',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                }}
                            >
                                {consultation.diagnosis ||
                                    'Not provided'}
                            </div>
                        </div>

                        {/* Prescription */}

                        <div
                            style={{
                                marginBottom: '16px',
                            }}
                        >
                            <strong>
                                Prescription
                            </strong>

                            <div
                                style={{
                                    marginTop: '6px',
                                    padding: '12px',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                }}
                            >
                                {consultation.prescription ||
                                    'Not provided'}
                            </div>
                        </div>

                        {/* Medicines */}

                        <div
                            style={{
                                marginBottom: '16px',
                            }}
                        >
                            <strong>
                                Medicines
                            </strong>

                            <div
                                style={{
                                    marginTop: '6px',
                                    padding: '12px',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                }}
                            >
                                {consultation.medicines ||
                                    'Not provided'}
                            </div>
                        </div>

                        {/* Follow Up */}

                        <div
                            style={{
                                marginBottom: '16px',
                            }}
                        >
                            <strong>
                                Follow-up
                            </strong>

                            <div
                                style={{
                                    marginTop: '6px',
                                    padding: '12px',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                }}
                            >
                                {consultation.followUpDays
                                    ? `Visit again after ${consultation.followUpDays} days`
                                    : 'Not specified'}
                            </div>
                        </div>

                        {/* Notes */}

                        <div
                            style={{
                                marginBottom: '16px',
                            }}
                        >
                            <strong>
                                Doctor's Notes
                            </strong>

                            <div
                                style={{
                                    marginTop: '6px',
                                    padding: '12px',
                                    background: '#f8fafc',
                                    borderRadius: '8px',
                                }}
                            >
                                {consultation.notes ||
                                    'No additional notes'}
                            </div>
                        </div>

                        {/* Consultation Date */}

                        {consultation.consultationDate && (
                            <div>
                                <strong>
                                    Consultation Date
                                </strong>

                                <div
                                    style={{
                                        marginTop: '6px',
                                        color: '#64748b',
                                    }}
                                >
                                    {consultation.consultationDate.replace(
                                        'T',
                                        ' '
                                    )}
                                </div>
                            </div>
                        )}

                    </div>
                )}

                {/* =================================================
                    CHAT
                ================================================= */}

                <div className="panel">

                    <div className="panel-header">

                        <h3>
                            Chat with Doctor
                        </h3>

                    </div>

                    <div
                        style={{
                            height: 350,
                            overflowY: 'auto',
                            border: '1px solid #e5e7eb',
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
                            </p>

                        ) : (

                            messages.map((msg) => (

                                <div
                                    key={msg.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent:
                                            msg.sender === 'PATIENT'
                                                ? 'flex-end'
                                                : 'flex-start',
                                        marginBottom: 12,
                                    }}
                                >

                                    <div
                                        style={{
                                            background:
                                                msg.sender === 'PATIENT'
                                                    ? '#2563eb'
                                                    : '#f1f5f9',

                                            color:
                                                msg.sender === 'PATIENT'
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
                                            {msg.sender ===
                                                'PATIENT'
                                                ? 'You'
                                                : 'Doctor'}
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

                    {consultation?.appointment?.status !==
                        'COMPLETED' ? (

                        <div
                            style={{
                                display: 'flex',
                                gap: 12,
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
                                onKeyDown={handleKeyDown}
                                placeholder="Type your message..."
                                disabled={sending}
                                style={{
                                    flex: 1,
                                    padding: 12,
                                    borderRadius: 10,
                                    border:
                                        '1px solid #d1d5db',
                                }}
                            />

                            <button
                                className="btn btn-primary"
                                onClick={sendMessage}
                                disabled={
                                    !message.trim() ||
                                    sending
                                }
                            >
                                {sending
                                    ? 'Sending...'
                                    : 'Send'}
                            </button>

                        </div>

                    ) : (

                        <div
                            style={{
                                padding: '12px',
                                background: '#f0fdf4',
                                border:
                                    '1px solid #86efac',
                                borderRadius: '8px',
                                color: '#166534',
                                fontWeight: '600',
                            }}
                        >
                            This consultation has been
                            completed. You can view the
                            consultation details above.
                        </div>

                    )}

                    {/* =================================================
                        BACK BUTTON
                    ================================================= */}

                    <div
                        style={{
                            marginTop: 20,
                        }}
                    >

                        <button
                            className="btn btn-secondary"
                            onClick={() =>
                                navigate(
                                    '/appointments'
                                )
                            }
                        >
                            Back to Appointments
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}