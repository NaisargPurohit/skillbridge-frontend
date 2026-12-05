import React from 'react';
import { formatSafeText } from '../utils/formatSafeText.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Bot, User, AlertCircle, RefreshCw } from 'lucide-react';

export function ChatMessage({ message, onRetry, onChipClick, isSending = false }) {
  const isAssistant = message.role === 'assistant';
  const isError = Boolean(message.isError);

  return (
    <div
      data-testid={`chat-message-${message.id || message.role}`}
      className={`flex flex-col space-y-1 ${isAssistant ? 'items-start' : 'items-end'}`}
    >
      {/* Role Header */}
      <div className="flex items-center gap-1.5 px-1 text-[11px] font-semibold text-surface-muted">
        {isAssistant ? (
          <>
            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-teal text-white">
              <Bot className="h-2.5 w-2.5" aria-hidden="true" />
            </div>
            <span>SkillBridge Assistant</span>
            {message.source === 'faq' && (
              <Badge variant="teal" size="sm" className="ml-1 px-1.5 py-0 text-[10px]">
                From our FAQ
              </Badge>
            )}
          </>
        ) : (
          <>
            <span>You</span>
            <div className="bg-sand-dark flex h-4 w-4 items-center justify-center rounded-full text-surface-heading">
              <User className="h-2.5 w-2.5" aria-hidden="true" />
            </div>
          </>
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] break-words rounded-card px-3.5 py-2.5 text-xs leading-relaxed shadow-soft sm:text-sm ${
          isError
            ? 'border-danger/30 bg-danger/10 border text-surface-heading'
            : isAssistant
              ? 'border-surface-border border bg-surface-card text-surface-heading'
              : 'bg-teal text-white'
        }`}
      >
        {isError && (
          <div className="mb-1 flex items-center gap-1 font-semibold text-danger dark:text-red-400">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Notice</span>
          </div>
        )}
        <div className="whitespace-pre-wrap">{formatSafeText(message.text)}</div>

        {/* Suggested Question Chips */}
        {isAssistant && Array.isArray(message.chips) && message.chips.length > 0 && onChipClick && (
          <div className="mt-2.5 flex flex-wrap gap-1.5" data-testid="chat-suggestion-chips">
            {message.chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => onChipClick(chip)}
                disabled={isSending}
                className="border-surface-border rounded-chip border bg-surface-mutedBg px-2.5 py-1 text-left text-[11px] font-medium text-surface-heading transition-colors hover:bg-brand-soft hover:text-brand-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Try Again Action for Error States */}
        {isError && onRetry && (
          <div className="border-danger/20 mt-2.5 flex items-center justify-between border-t pt-2">
            <button
              type="button"
              onClick={() => onRetry(message.retryText, message.id)}
              disabled={isSending}
              className="border-teal/30 shadow-xs hover:text-teal-dark inline-flex items-center gap-1.5 rounded-chip border bg-surface-card px-2.5 py-1 text-xs font-semibold text-brand-text transition-colors hover:bg-teal-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 shrink-0 ${isSending ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Try again</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatMessage;
