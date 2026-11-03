import React from 'react';
import { formatSafeText } from '../utils/formatSafeText.jsx';
import { Badge } from '../../../components/ui/Badge.jsx';
import { Bot, User, AlertCircle } from 'lucide-react';

export function ChatMessage({ message }) {
  const isAssistant = message.role === 'assistant';
  const isError = Boolean(message.isError);

  return (
    <div
      data-testid={`chat-message-${message.id || message.role}`}
      className={`flex flex-col space-y-1 ${
        isAssistant ? 'items-start' : 'items-end'
      }`}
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
              <Badge variant="teal" size="sm" className="ml-1 text-[10px] py-0 px-1.5">
                From our FAQ
              </Badge>
            )}
          </>
        ) : (
          <>
            <span>You</span>
            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-sand-dark text-ink">
              <User className="h-2.5 w-2.5" aria-hidden="true" />
            </div>
          </>
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] rounded-card px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed shadow-soft break-words ${
          isError
            ? 'border border-danger/30 bg-danger/10 text-ink'
            : isAssistant
            ? 'border border-teal/15 bg-white text-ink'
            : 'bg-teal text-white'
        }`}
      >
        {isError && (
          <div className="mb-1 flex items-center gap-1 font-semibold text-danger">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Notice</span>
          </div>
        )}
        <div className="whitespace-pre-wrap">{formatSafeText(message.text)}</div>
      </div>
    </div>
  );
}

export default ChatMessage;

