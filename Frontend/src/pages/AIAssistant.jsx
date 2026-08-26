import {
    Bot,
    Send,
    Trash2,
    User,
} from 'lucide-react';

import { useState } from 'react';

import { aiAssistantService } from '../api';

export default function AIAssistant() {

    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'ai',
            text:
                'Hello! I am your HealthCloud AI Assistant. How can I help you today?',
        },
    ]);

    const [input, setInput] = useState('');

    const [loading, setLoading] = useState(false);

    // =========================================================
    // SEND MESSAGE
    // =========================================================

    const handleSendMessage = async (e) => {

        e.preventDefault();

        const trimmedMessage = input.trim();

        if (!trimmedMessage || loading) {
            return;
        }

        const userMessage = {
            id: Date.now(),
            sender: 'user',
            text: trimmedMessage,
        };

        setMessages((previous) => [
            ...previous,
            userMessage,
        ]);

        setInput('');
        setLoading(true);

        try {

            const response =
                await aiAssistantService.chat(
                    trimmedMessage
                );

            const aiMessage = {
                id: Date.now() + 1,
                sender: 'ai',
                text:
                    response?.reply ||
                    'Sorry, I could not generate a response.',
            };

            setMessages((previous) => [
                ...previous,
                aiMessage,
            ]);

        } catch (error) {

            console.error(
                'AI Assistant request failed:',
                error
            );

            const errorMessage = {
                id: Date.now() + 1,
                sender: 'ai',
                text:
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    'Sorry, I could not connect to the AI service right now.',
            };

            setMessages((previous) => [
                ...previous,
                errorMessage,
            ]);

        } finally {

            setLoading(false);

        }
    };

    // =========================================================
    // CLEAR CHAT
    // =========================================================

    const handleClearChat = () => {

        setMessages([
            {
                id: Date.now(),
                sender: 'ai',
                text:
                    'Hello! I am your HealthCloud AI Assistant. How can I help you today?',
            },
        ]);

        setInput('');
    };

    // =========================================================
    // SUGGESTED QUESTION
    // =========================================================

    const handleSuggestedQuestion = (question) => {
        setInput(question);
    };

    return (
        <div className="animate-fade-in">

            <div className="page-body">

                {/* =====================================================
            HEADER
        ====================================================== */}

                <div
                    className="panel"
                    style={{
                        marginBottom: '24px',
                    }}
                >

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '16px',
                            flexWrap: 'wrap',
                        }}
                    >

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                            }}
                        >

                            <div
                                className="stat-icon-wrapper"
                                style={{
                                    width: '46px',
                                    height: '46px',
                                    flexShrink: 0,
                                }}
                            >
                                <Bot size={23} />
                            </div>

                            <div>

                                <h2
                                    style={{
                                        margin: 0,
                                        fontSize: '22px',
                                        color: 'var(--text-main)',
                                    }}
                                >
                                    AI Assistant
                                </h2>

                                <p
                                    style={{
                                        margin: '4px 0 0',
                                        fontSize: '13px',
                                        color: 'var(--text-muted)',
                                    }}
                                >
                                    Your HealthCloud health information assistant
                                </p>

                            </div>

                        </div>

                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={handleClearChat}
                        >
                            <Trash2 size={14} />
                            Clear Chat
                        </button>

                    </div>

                </div>


                {/* =====================================================
            DISCLAIMER
        ====================================================== */}

                <div
                    style={{
                        padding: '12px 16px',
                        marginBottom: '20px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor:
                            'rgba(37, 99, 235, 0.06)',
                        border:
                            '1px solid rgba(37, 99, 235, 0.12)',
                        color: 'var(--text-muted)',
                        fontSize: '12px',
                        lineHeight: '1.6',
                    }}
                >

                    <strong
                        style={{
                            color: 'var(--primary)',
                        }}
                    >
                        Important:
                    </strong>{' '}

                    The AI Assistant provides general health
                    information and does not replace advice,
                    diagnosis, or treatment from a qualified
                    healthcare professional.

                </div>


                {/* =====================================================
            CHAT
        ====================================================== */}

                <div
                    className="panel"
                    style={{
                        padding: 0,
                        overflow: 'hidden',
                        marginBottom: '24px',
                    }}
                >

                    {/* ===================================================
              MESSAGES
          ==================================================== */}

                    <div
                        style={{
                            minHeight: '460px',
                            maxHeight: '560px',
                            overflowY: 'auto',
                            padding: '24px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '18px',
                            background: 'var(--bg-card)',
                        }}
                    >

                        {messages.map((message) => {

                            const isUser =
                                message.sender === 'user';

                            return (
                                <div
                                    key={message.id}
                                    style={{
                                        display: 'flex',
                                        justifyContent: isUser
                                            ? 'flex-end'
                                            : 'flex-start',
                                        width: '100%',
                                    }}
                                >

                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '10px',
                                            maxWidth: '78%',
                                            flexDirection: isUser
                                                ? 'row-reverse'
                                                : 'row',
                                        }}
                                    >

                                        {/* AVATAR */}

                                        <div
                                            style={{
                                                width: '34px',
                                                height: '34px',
                                                minWidth: '34px',
                                                borderRadius: '50%',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                backgroundColor: isUser
                                                    ? 'var(--primary)'
                                                    : 'var(--primary-glow)',
                                                color: isUser
                                                    ? '#ffffff'
                                                    : 'var(--primary)',
                                            }}
                                        >

                                            {isUser ? (
                                                <User size={17} />
                                            ) : (
                                                <Bot size={17} />
                                            )}

                                        </div>


                                        {/* MESSAGE */}

                                        <div
                                            style={{
                                                padding: '12px 15px',
                                                borderRadius: '14px',
                                                backgroundColor: isUser
                                                    ? 'var(--primary)'
                                                    : 'var(--bg-main)',
                                                color: isUser
                                                    ? '#ffffff'
                                                    : 'var(--text-main)',
                                                border: isUser
                                                    ? 'none'
                                                    : '1px solid var(--border-color)',
                                                fontSize: '14px',
                                                lineHeight: '1.6',
                                                wordBreak: 'break-word',
                                                whiteSpace: 'pre-wrap',
                                            }}
                                        >
                                            {message.text}
                                        </div>

                                    </div>

                                </div>
                            );
                        })}

                        {/* =================================================
                AI LOADING
            ================================================= */}

                        {loading && (

                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    color: 'var(--text-muted)',
                                    fontSize: '13px',
                                }}
                            >

                                <div
                                    className="stat-icon-wrapper"
                                    style={{
                                        width: '34px',
                                        height: '34px',
                                    }}
                                >
                                    <Bot size={16} />
                                </div>

                                AI Assistant is thinking...

                            </div>

                        )}

                    </div>


                    {/* ===================================================
              INPUT
          ==================================================== */}

                    <div
                        style={{
                            borderTop:
                                '1px solid var(--border-color)',
                            padding: '16px',
                            background: 'var(--bg-card)',
                        }}
                    >

                        <form
                            onSubmit={handleSendMessage}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                            }}
                        >

                            <input
                                type="text"
                                className="input-control"
                                value={input}
                                onChange={(e) =>
                                    setInput(e.target.value)
                                }
                                placeholder="Ask a health-related question..."
                                style={{
                                    flex: 1,
                                }}
                                disabled={loading}
                            />

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={
                                    !input.trim() ||
                                    loading
                                }
                            >

                                <Send size={17} />

                                {loading
                                    ? 'Sending...'
                                    : 'Send'}

                            </button>

                        </form>

                    </div>

                </div>


                {/* =====================================================
            SUGGESTED QUESTIONS
        ====================================================== */}

                <div className="panel">

                    <div className="panel-header">

                        <div>

                            <h3
                                style={{
                                    margin: 0,
                                }}
                            >
                                Suggested Questions
                            </h3>

                            <p
                                style={{
                                    margin: '4px 0 0',
                                    fontSize: '12px',
                                    color: 'var(--text-muted)',
                                }}
                            >
                                Try one of these questions
                            </p>

                        </div>

                    </div>


                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns:
                                'repeat(auto-fit, minmax(220px, 1fr))',
                            gap: '12px',
                        }}
                    >

                        {[
                            'What type of doctor should I consult?',
                            'What should I prepare before an appointment?',
                            'What do these medical terms mean?',
                            'When should I seek medical attention?',
                        ].map((question) => (

                            <button
                                key={question}
                                type="button"
                                className="btn btn-secondary"
                                style={{
                                    justifyContent: 'flex-start',
                                    textAlign: 'left',
                                }}
                                onClick={() =>
                                    handleSuggestedQuestion(
                                        question
                                    )
                                }
                            >
                                {question}
                            </button>

                        ))}

                    </div>

                </div>

            </div>

        </div>
    );
}