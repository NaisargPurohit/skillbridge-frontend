import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { sendChatMessage, clearChatSession } from '../api/chatApi.js';
import { getChatSessionId, resetChatSessionId } from '../utils/session.js';
import { ChatMessage } from './ChatMessage.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  Bot,
  Sparkles,
} from 'lucide-react';

const SUGGESTED_QUESTIONS = [
  'How do SkillCoins work?',
  'Can I upload files?',
  'How do blind reviews work?',
  'How do I earn Premium?',
];

const INITIAL_MESSAGE = {
  id: 'init_01',
  role: 'assistant',
  text: 'Hello! I am your SkillBridge campus assistant. Ask me anything about tasks, SkillCoins, or your Impact Passport.',
  timestamp: Date.now(),
};

export function ChatWidget() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const floatingBtnRef = useRef(null);
  const inputRef = useRef(null);
  const messageEndRef = useRef(null);
  const prevOpenRef = useRef(isOpen);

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

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen && typeof messageEndRef.current?.scrollIntoView === 'function') {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSending, isOpen]);

  // If on landing page and hero is still in view, do not show widget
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
      const assistantMsg = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        text: data?.reply || 'I am sorry, I did not receive an answer. Please check our FAQ.',
        source: data?.source || 'model',
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      let errorMessage = 'Something went wrong. Please check our FAQ or try again.';

      if (err?.code === 'AI_UNAVAILABLE') {
        errorMessage = 'The AI assistant is temporarily unavailable. Please check our /faq or reach out via /contact.';
      } else if (err?.code === 'AI_QUOTA') {
        errorMessage = 'AI assistance quota reached for this session. Please consult our /faq for key details.';
      } else if (err?.code === 'RATE_LIMITED') {
        errorMessage = 'You are sending messages too quickly. Please wait a moment before sending your next question.';
      } else if (err?.message) {
        errorMessage = err.message;
      }

      const errorAssistantMsg = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: errorMessage,
        source: 'model',
        isError: true,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorAssistantMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleClearChat = async () => {
    const sessionId = getChatSessionId();
    try {
      await clearChatSession(sessionId);
    } catch {
      // Clear locally even if API call fails
    }
    resetChatSessionId();
    setMessages([INITIAL_MESSAGE]);
    inputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        <button
          ref={floatingBtnRef}
          type="button"
          aria-label={isOpen ? 'Close help chat' : 'Open SkillBridge Help Chat'}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-teal text-white shadow-soft transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
        >
          {isOpen ? (
            <X className="h-6 w-6" aria-hidden="true" />
          ) : (
            <MessageSquare className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Chat Panel (Labelled Region, Never covers rail on 390px: right-12 leaves right 48px free) */}
      {isOpen && (
        <section
          aria-labelledby="chat-widget-title"
          aria-label="SkillBridge Help Chat"
          data-testid="chat-panel"
          className="fixed bottom-20 right-12 sm:bottom-24 sm:right-6 z-40 flex flex-col w-[320px] sm:w-[380px] max-w-[calc(100vw-3.75rem)] h-[480px] sm:h-[540px] max-h-[75vh] rounded-card border border-teal/20 bg-sand text-ink shadow-elevated overflow-hidden animate-fade-in"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-teal/15 bg-white px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-chip bg-teal-soft text-teal">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 id="chat-widget-title" className="font-display text-sm font-bold text-ink">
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
                className="flex h-7 w-7 items-center justify-center rounded-chip text-surface-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="flex h-7 w-7 items-center justify-center rounded-chip text-surface-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Suggested Questions (only if short message list) */}
          {messages.length <= 2 && (
            <div className="border-b border-teal/10 bg-white/50 px-3 py-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-surface-muted block mb-1.5">
                Suggested Questions
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSendMessage(q)}
                    disabled={isSending}
                    className="rounded-chip border border-teal/20 bg-white px-2.5 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-teal-soft hover:text-teal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal disabled:opacity-50"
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
            className="flex-1 overflow-y-auto p-4 space-y-3"
          >
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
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
                <div className="flex items-center gap-1 rounded-card border border-teal/15 bg-white px-3 py-2 shadow-soft">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal" style={{ animationDelay: '0ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal" style={{ animationDelay: '150ms' }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal" style={{ animationDelay: '300ms' }} />
                  <span className="sr-only">AI Assistant is typing...</span>
                </div>
              </div>
            )}
            <div ref={messageEndRef} />
          </div>

          {/* Disclaimer Note */}
          <div className="border-t border-teal/10 bg-white/70 px-3 py-1.5 text-center text-[10px] text-surface-muted leading-tight">
            <span>AI can make mistakes. Check important details in the </span>
            <Link
              to="/faq"
              className="font-semibold text-teal underline hover:text-teal/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal"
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
            className="border-t border-teal/15 bg-white p-3 space-y-2"
          >
            <div className="relative">
              <label htmlFor="chat-message-input" className="sr-only">
                Your message
              </label>
              <textarea
                ref={inputRef}
                id="chat-message-input"
                rows={2}
                maxLength={500}
                placeholder="Ask about tasks, SkillCoins... (Enter to send)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                disabled={isSending}
                className="w-full resize-none rounded-chip border border-teal/20 bg-sand/40 px-3 py-2 text-xs text-ink placeholder:text-surface-muted focus:border-teal focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal disabled:opacity-50"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-surface-muted">
              <span className={input.length >= 480 ? 'font-bold text-danger' : ''}>
                {input.length}/500
              </span>

              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!input.trim() || input.length > 500 || isSending}
                rightIcon={<Send className="h-3 w-3" />}
                className="text-xs py-1 px-3"
              >
                Send
              </Button>
            </div>
          </form>
        </section>
      )}
    </>
  );
}

export default ChatWidget;

