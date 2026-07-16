// =============================================================================
// FIFA World Cup 2026 – OmniSphere: AI Console Component
// =============================================================================

import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import DOMPurify from 'dompurify';
import { useAppStore } from '../../store/useAppStore';
import { useAIQuery, useTranslation } from '../../hooks';
import { AlertBanner, Spinner } from '../common';
import { sanitizeInput } from '../../utils/sanitize';
import type { AIResponse } from '../../types';

// ─── Rendered AI Message ──────────────────────────────────────────────────────

interface AIMessageProps {
  response: AIResponse;
  onActionTarget?: (target: string) => void;
}

const AIMessage: React.FC<AIMessageProps> = ({ response, onActionTarget }) => {
  const { t } = useTranslation();

  return (
    <article
      className="glass rounded-2xl p-4 animate-slide-up"
      aria-label={`AI Response: ${response.intent}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-white/10">
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shrink-0" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider">OmniSphere AI</span>
          <span className="text-xs text-slate-500 ml-2 capitalize">{response.intent.replace('_', ' ')}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="text-xs text-slate-500 font-mono"
            title={`${t('ai.confidence')}: ${Math.round(response.confidence * 100)}%`}
            aria-label={`Confidence: ${Math.round(response.confidence * 100)}%`}
          >
            {Math.round(response.confidence * 100)}%
          </span>
          <span className="text-xs text-slate-600 font-mono">{response.processingMs}ms</span>
        </div>
      </div>

      {/* Markdown Content */}
      <div className="ai-prose text-sm" aria-live="polite">
        <ReactMarkdown>{DOMPurify.sanitize(response.markdown)}</ReactMarkdown>
      </div>

      {/* Alerts */}
      {response.alerts.length > 0 && (
        <div className="mt-4 space-y-2" aria-label="Related alerts">
          {response.alerts.map((alert) => (
            <AlertBanner
              key={alert.id}
              type={alert.type}
              title={alert.title}
              body={alert.body}
              actionLabel={alert.actionLabel}
              onAction={alert.actionTarget ? () => onActionTarget?.(alert.actionTarget!) : undefined}
            />
          ))}
        </div>
      )}

      {/* Sources */}
      {response.sources.length > 0 && (
        <div className="mt-3 pt-3 border-t border-white/5">
          <p className="text-xs text-slate-500 mb-1.5">{t('ai.sources')}:</p>
          <div className="flex flex-wrap gap-1.5">
            {response.sources.map((src, i) => (
              <span key={i} className="text-xs bg-white/5 text-slate-400 rounded-full px-2 py-0.5 border border-white/10">
                {src}
              </span>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};

// ─── Quick Prompt Chip ────────────────────────────────────────────────────────

interface PromptChipProps {
  prompt: string;
  onClick: (p: string) => void;
}

const PromptChip: React.FC<PromptChipProps> = ({ prompt, onClick }) => (
  <button
    onClick={() => onClick(prompt)}
    className="text-xs glass rounded-full px-3 py-1.5 text-slate-300 hover:text-white hover:bg-white/10 transition-all duration-200 text-left focus-visible:ring-2 focus-visible:ring-brand-500"
    aria-label={`Suggest: ${prompt}`}
  >
    {prompt}
  </button>
);

// ─── Main AIConsole Component ─────────────────────────────────────────────────

interface AIConsoleProps {
  onNavigate?: (target: string) => void;
}

export const AIConsole: React.FC<AIConsoleProps> = ({ onNavigate }) => {
  const { t } = useTranslation();
  const aiHistory = useAppStore((s) => s.aiHistory);
  const clearAIHistory = useAppStore((s) => s.clearAIHistory);
  const { submitQuery, isLoading, error, suggestedPrompts } = useAIQuery();

  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiHistory.length, isLoading]);

  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) {
      setInputError('Please enter a question.');
      return;
    }
    setInputError(null);
    const query = inputValue;
    setInputValue('');
    await submitQuery(query);
  }, [inputValue, submitQuery]);

  const handleChip = useCallback(async (prompt: string) => {
    setInputValue('');
    setInputError(null);
    await submitQuery(prompt);
  }, [submitQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = sanitizeInput(e.target.value);
    setInputValue(sanitized);
    if (inputError) setInputError(null);
  };

  return (
    <section className="flex flex-col h-full" aria-label="OmniSphere AI Assistant">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-700 flex items-center justify-center animate-glow" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <div>
            <h2 className="font-display font-semibold text-white text-sm">{t('nav.ai')}</h2>
            <p className="text-xs text-slate-500">RAG-Powered · Local KB · {aiHistory.length} queries</p>
          </div>
        </div>
        {aiHistory.length > 0 && (
          <button
            onClick={clearAIHistory}
            className="btn-ghost text-xs"
            aria-label={t('ai.clearHistory')}
          >
            {t('ai.clearHistory')}
          </button>
        )}
      </div>

      {/* Conversation History */}
      <div
        className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0"
        role="log"
        aria-live="polite"
        aria-label="AI conversation history"
      >
        {aiHistory.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500/20 to-purple-700/20 flex items-center justify-center mb-4" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgb(99,102,241)" strokeWidth="2">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm mb-1">OmniSphere AI is ready</p>
            <p className="text-slate-600 text-xs">Ask about navigation, transport, incidents, or crowd management</p>
          </div>
        )}

        {aiHistory.map((response) => (
          <AIMessage
            key={response.requestId}
            response={response}
            onActionTarget={onNavigate}
          />
        ))}

        {isLoading && (
          <div className="glass rounded-2xl p-4 flex items-center gap-3" aria-live="polite" aria-label={t('ai.thinking')}>
            <Spinner size="sm" label={t('ai.thinking')} />
            <span className="text-sm text-slate-400 italic">{t('ai.thinking')}</span>
          </div>
        )}

        {(error || inputError) && (
          <AlertBanner
            type="danger"
            title={error ?? inputError ?? t('common.error')}
          />
        )}

        <div ref={endRef} />
      </div>

      {/* Suggested Prompts */}
      {aiHistory.length === 0 && (
        <div className="mt-4 flex flex-wrap gap-2" role="list" aria-label="Suggested questions">
          {suggestedPrompts.map((p, i) => (
            <PromptChip key={i} prompt={p} onClick={handleChip} />
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="mt-4" noValidate>
        <div className="flex gap-2">
          <label htmlFor="ai-input" className="sr-only">{t('ai.placeholder')}</label>
          <input
            id="ai-input"
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            placeholder={t('ai.placeholder')}
            disabled={isLoading}
            maxLength={500}
            aria-describedby={inputError ? 'ai-input-error' : undefined}
            aria-invalid={!!inputError}
            className="input-field flex-1 text-sm"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="btn-primary shrink-0"
            aria-label={t('ai.send')}
          >
            {isLoading ? <Spinner size="sm" /> : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            )}
            <span className="hidden sm:inline">{t('ai.send')}</span>
          </button>
        </div>
        {inputError && (
          <p id="ai-input-error" role="alert" className="text-red-400 text-xs mt-1.5">{inputError}</p>
        )}
      </form>
    </section>
  );
};
