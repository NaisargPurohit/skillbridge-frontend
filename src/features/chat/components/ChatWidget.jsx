import React, { useState, useEffect, useRef, useContext } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChatMessage } from './ChatMessage.jsx';
import { sendChatMessage, clearChatSession, getChatSession } from '../api/chatApi.js';
import { getChatSessionId, setChatSessionId, resetChatSessionId } from '../utils/session.js';
import { resolveChatReplyDetailed, answerFromLocalFaq } from '../utils/chatFallback.js';
import { AuthContext } from '../../auth/AuthContext.jsx';
import { X, Send, RotateCcw, Sparkles, Bot } from 'lucide-react';
import styles from './ChatLauncher.module.css';

const SUGGESTED_QUESTIONS = [
  'How do SkillCoins work?',
  'How do blind reviews work?',
  'What is the Impact Passport?',
  'How do I earn Premium?',
];

const INITIAL_MESSAGE = {
  id: 'init_01',
  role: 'assistant',
  text: 'Hello! I am your SkillBridge campus assistant. Ask me anything about tasks, SkillCoins, or your Impact Passport.',
  timestamp: Date.now(),
};

/**
 * Maps error objects or network exceptions to friendly, safe user guidance.
 * Strictly avoids exposing raw browser error messages (such as "Failed to fetch").
 */
function resolveFriendlyErrorMessage(err) {
  if (err?.code === 'AI_UNAVAILABLE') {
    return 'The AI assistant is temporarily unavailable. Please check our /faq or reach out via /contact.';
  }
  if (err?.code === 'AI_QUOTA') {
    return 'AI assistance quota reached for this session. Please consult our /faq for key details.';
  }
  if (err?.code === 'RATE_LIMITED') {
    return 'You are sending messages too quickly. Please wait a moment before sending your next question.';
  }
  // Map every non-ApiError failure (TypeError, network down, aborted request, NETWORK_ERROR, etc.)
  return "I can't reach the help service right now. Please try again, or look in the [FAQ](/faq).";
}

export function ChatWidget() {
  const location = useLocation();
  const auth = useContext(AuthContext);
  const isAuthenticated = auth?.status === 'authenticated';
  const [isOpen, setIsOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const floatingBtnRef = useRef(null);
  const inputRef = useRef(null);
  const messageEndRef = useRef(null);
  const prevOpenRef = useRef(isOpen);

  // 0. Hydrate chat history from active session (only when authenticated and a backend sessionId exists)
  useEffect(() => {
    if (!isAuthenticated) return;
    const sid = getChatSessionId();
    if (!sid) return;

    let cancelled = false;
    const hydrateHistory = async () => {
      try {
        const res = await getChatSession(sid);
        if (!cancelled && res?.messages && res.messages.length > 0) {
          const formatted = res.messages.map((m, idx) => ({
            id: m.id || `hist_${idx}`,
            role: m.role,
            text: m.content || m.text || '',
            timestamp: m.createdAt ? new Date(m.createdAt).getTime() : Date.now(),
          }));
          setMessages(formatted);
        }
      } catch {
        // On 404/400 or invalid session, start a fresh session without an error banner
        resetChatSessionId();
      }
    };
    hydrateHistory();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  // 1. Landing Hero Visibility Detection
  useEffect(() => {
    if (location.pathname !== '/') {
      setScrolledPastHero(true);
      return;
    }

    const checkHero = () => {
      const heroEl = document.getElementById('hero');
      if (!heroEl) {
        setScrolledPastHero(window.scrollY > 300);
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      const past = rect.bottom <= 200 || window.scrollY > 350;
      setScrolledPastHero(past);
    };

    checkHero();
    window.addEventListener('scroll', checkHero, { passive: true });
    return () => window.removeEventListener('scroll', checkHero);
  }, [location.pathname]);

  // 2. Keyboard & Focus Management: Esc closes, focus returns to button
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (prevOpenRef.current && !isOpen) {
      // Panel just closed: return focus to floating trigger button
      floatingBtnRef.current?.focus();
    } else if (!prevOpenRef.current && isOpen) {
      // Panel just opened: focus message input
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
    prevOpenRef.current = isOpen;
  }, [isOpen]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (isOpen && typeof messageEndRef.current?.scrollIntoView === 'function') {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isSending]);

  // Suppression on landing hero
  const shouldRender = location.pathname !== '/' || scrolledPastHero;
  if (!shouldRender) {
    return null;
  }

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || input).trim();
    if (!text || text.length > 500 || isSending) return;

    const userMsg = {
      id: `usr_${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    const sessionId = getChatSessionId();

    try {
      const data = await sendChatMessage(text, sessionId);
      if (data?.sessionId) {
        setChatSessionId(data.sessionId);
      }
      const resolved = resolveChatReplyDetailed(text, data?.reply);
      const assistantMsg = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        text: resolved.text,
        chips: resolved.chips,
        source: resolved.source || data?.source || 'model',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      if (
        err?.code &&
        err.code !== 'AI_UNAVAILABLE' &&
        err.code !== 'AI_QUOTA' &&
        err.code !== 'RATE_LIMITED' &&
        err.code !== 'NETWORK_ERROR'
      ) {
        const local = answerFromLocalFaq(text);
        setMessages((prev) => [
          ...prev,
          {
            id: `ast_${Date.now()}`,
            role: 'assistant',
            text: local.text,
            chips: local.chips,
            source: local.source,
            timestamp: Date.now(),
          },
        ]);
        return;
      }
      const errorMessage = resolveFriendlyErrorMessage(err);
      const errorAssistantMsg = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: errorMessage,
        source: 'model',
        isError: true,
        retryText: text,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorAssistantMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleRetry = async (retryText, errorMsgId) => {
    const textToSend = retryText || messages.filter((m) => m.role === 'user').slice(-1)[0]?.text;
    if (!textToSend || isSending) return;

    // Remove previous error message to prevent stacking
    if (errorMsgId) {
      setMessages((prev) => prev.filter((m) => m.id !== errorMsgId));
    }

    setIsSending(true);
    const sessionId = getChatSessionId();

    try {
      const data = await sendChatMessage(textToSend, sessionId);
      if (data?.sessionId) {
        setChatSessionId(data.sessionId);
      }
      const resolved = resolveChatReplyDetailed(textToSend, data?.reply);
      const assistantMsg = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        text: resolved.text,
        chips: resolved.chips,
        source: resolved.source || data?.source || 'model',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const errorMessage = resolveFriendlyErrorMessage(err);
      const errorAssistantMsg = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: errorMessage,
        source: 'model',
        isError: true,
        retryText: textToSend,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorAssistantMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = async () => {
    const sessionId = getChatSessionId();
    if (sessionId) {
      try {
        await clearChatSession(sessionId);
      } catch {
        // Clear locally even if API call fails
      }
    }
    resetChatSessionId();
    setMessages([INITIAL_MESSAGE]);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Trigger Button (From Uiverse.io by vinodjangid07) */}
      <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
        <button
          ref={floatingBtnRef}
          type="button"
          aria-label={isOpen ? 'Close help chat' : 'Open SkillBridge Help Chat'}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className={styles.launcher}
        >
          {isOpen ? (
            <X className={`h-6 w-6 text-white ${styles.icon}`} aria-hidden="true" />
          ) : (
            <svg
              height="1.6em"
              fill="white"
              viewBox="0 0 1000 1000"
              aria-hidden="true"
              className={styles.icon}
            >
              <path d="M881.1,720.5H434.7L173.3,941V720.5h-54.4C58.8,720.5,10,671.1,10,610.2v-441C10,108.4,58.8,59,118.9,59h762.2C941.2,59,990,108.4,990,169.3v441C990,671.1,941.2,720.5,881.1,720.5L881.1,720.5z M935.6,169.3c0-30.4-24.4-55.2-54.5-55.2H118.9c-30.1,0-54.5,24.7-54.5,55.2v441c0,30.4,24.4,55.1,54.5,55.1h54.4h54.4v110.3l163.3-110.2H500h381.1c30.1,0,54.5-24.7,54.5-55.1V169.3L935.6,169.3z M717.8,444.8c-30.1,0-54.4-24.7-54.4-55.1c0-30.4,24.3-55.2,54.4-55.2c30.1,0,54.5,24.7,54.5,55.2C772.2,420.2,747.8,444.8,717.8,444.8L717.8,444.8z M500,444.8c-30.1,0-54.4-24.7-54.4-55.1c0-30.4,24.3-55.2,54.4-55.2c30.1,0,54.4,24.7,54.4,55.2C554.4,420.2,530.1,444.8,500,444.8L500,444.8z M282.2,444.8c-30.1,0-54.5-24.7-54.5-55.1c0-30.4,24.4-55.2,54.5-55.2c30.1,0,54.4,24.7,54.4,55.2C336.7,420.2,312.3,444.8,282.2,444.8L282.2,444.8z" />
            </svg>
          )}
          {!isOpen && (
            <span className={styles.tooltip} aria-hidden="true">
              Chat
            </span>
          )}
        </button>
      </div>

      {/* Chat Panel (Labelled Region, Never covers rail on 390px: right-12 leaves right 48px free; uses dvh for virtual keyboard) */}
      {isOpen && (
        <section
          aria-labelledby="chat-widget-title"
          aria-label="SkillBridge Help Chat"
          data-testid="chat-panel"
          className="border-surface-border shadow-elevated animate-fade-in fixed bottom-20 right-12 z-40 flex h-[min(480px,calc(100dvh-6rem))] max-h-[calc(100dvh-5.5rem)] w-[320px] max-w-[calc(100vw-3.75rem)] flex-col overflow-hidden rounded-card border bg-surface-page text-surface-text sm:bottom-24 sm:right-6 sm:h-[min(540px,calc(100dvh-7rem))] sm:w-[380px]"
        >
          {/* Header */}
          <header className="border-surface-border flex shrink-0 items-center justify-between border-b bg-surface-card px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-chip bg-brand-soft text-brand-text">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="chat-widget-title" className="font-display text-sm font-bold text-surface-heading">
                  SkillBridge Help
                </h2>
                <span className="text-[10px] text-surface-muted">Instant campus answers</span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear chat"
                aria-label="Clear chat history"
                className="flex h-7 w-7 items-center justify-center rounded-chip text-surface-muted transition-colors hover:bg-surface-mutedBg hover:text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="flex h-7 w-7 items-center justify-center rounded-chip text-surface-muted transition-colors hover:bg-surface-mutedBg hover:text-surface-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Suggested Questions (only if short message list) */}
          {messages.length <= 2 && (
            <div className="border-surface-border shrink-0 border-b bg-surface-card/50 px-3 py-2">
              <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-surface-muted">
                Suggested Questions
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendMessage(q)}
                    disabled={isSending}
                    className="border-surface-border rounded-chip border bg-surface-card px-2.5 py-1 text-[11px] font-medium text-surface-heading transition-colors hover:bg-brand-soft hover:text-brand-text focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal disabled:opacity-50"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages Log (aria-live polite) */}
          <div
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            aria-label="Chat messages log"
            className="flex-1 space-y-3 overflow-y-auto p-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal/30"
          >
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                onRetry={handleRetry}
                onChipClick={handleSendMessage}
                isSending={isSending}
              />
            ))}

            {/* Typing Indicator */}
            {isSending && (
              <div
                role="status"
                aria-label="AI Assistant is typing..."
                className="flex items-center gap-1.5 px-1 py-1"
              >
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-teal text-white">
                  <Bot className="h-2.5 w-2.5" aria-hidden="true" />
                </div>
                <div className="border-surface-border flex items-center gap-1 rounded-card border bg-surface-card px-3 py-2 shadow-soft">
                  <span
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal"
                    style={{ animationDelay: '0ms' }}
                  />
                  <span
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal"
                    style={{ animationDelay: '150ms' }}
                  />
                  <span
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal"
                    style={{ animationDelay: '300ms' }}
                  />
                  <span className="sr-only">AI Assistant is typing...</span>
                </div>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          {/* Disclaimer Note */}
          <div className="border-surface-border shrink-0 border-t bg-surface-card/70 px-3 py-1.5 text-center text-[10px] leading-tight text-surface-muted">
            <span>AI can make mistakes. Check important details in the </span>
            <Link
              to="/faq"
              className="hover:text-teal/80 font-semibold text-brand-text underline focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
            >
              FAQ
            </Link>
            .
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="border-surface-border shrink-0 space-y-2 border-t bg-surface-card p-3"
          >
            <div className="relative">
              <label htmlFor="chat-message-input" className="sr-only">
                Your question for AI Help
              </label>
              <textarea
                id="chat-message-input"
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isSending}
                maxLength={500}
                placeholder="Ask about tasks, SkillCoins, or verification..."
                rows={2}
                className="border-surface-border bg-surface-mutedBg w-full resize-none rounded-card border p-2.5 text-xs text-surface-heading caret-surface-heading placeholder:text-surface-muted focus:border-teal focus:bg-surface-card focus:outline-none focus:ring-1 focus:ring-teal disabled:opacity-50 sm:text-sm"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-surface-muted">
              <span>{input.length}/500</span>
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Send message to AI help"
                className="hover:bg-teal-dark inline-flex items-center gap-1.5 rounded-chip bg-teal px-3 py-1.5 font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-40"
              >
                <span>Send</span>
                <Send className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}

export default ChatWidget;
