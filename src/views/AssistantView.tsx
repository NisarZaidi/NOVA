import React, { useState } from 'react';
import {
  Check,
  MessageSquarePlus,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react';
import { VoiceOrb } from '../components/VoiceOrb';
import {
  ConversationThread,
  InteractionMode,
  LocalAIStatus,
  VoiceState,
} from '../types/nova';

interface AssistantViewProps {
  aiStatus: LocalAIStatus;
  voiceState: VoiceState;
  liveTranscript: string;
  interactionMode: InteractionMode;
  onChangeInteractionMode: (mode: InteractionMode) => void;
  accentPalette: 'cyan-violet' | 'pure-cyan' | 'indigo-blue';
  threads: ConversationThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onCreateThread: () => void;
  onToggleVoice: () => void;
  onSendMessage: (content: string, modality: 'voice' | 'text') => void;
  onConfirmStagedAction: (actionId: string, approved: boolean) => void;
}

const SUGGESTED_PROMPTS = [
  'Open Visual Studio Code in my project folder',
  'Search recent markdown notes in Documents',
  'Inspect active browser tab and summarize',
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  aiStatus,
  voiceState,
  liveTranscript,
  interactionMode,
  onChangeInteractionMode,
  accentPalette,
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onToggleVoice,
  onSendMessage,
  onConfirmStagedAction,
}) => {
  const [input, setInput] = useState('');
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? threads[0];
  const isListening = voiceState === 'listening';
  const isOnline = aiStatus === 'online';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    onSendMessage(trimmed, 'text');
    setInput('');
  };

  return (
    <div className="h-[calc(100vh-3.5rem)] flex flex-col lg:flex-row overflow-hidden">
      {/* Left Thread History Rail */}
      <aside className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#0E1117] flex flex-col">
        <div className="p-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Sessions
          </h2>
          <button
            type="button"
            onClick={onCreateThread}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-white/[0.08] dark:text-slate-100 hover:bg-slate-800 dark:hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-44 lg:max-h-none">
          {threads.map((thread) => {
            const selected = thread.id === activeThread?.id;
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => onSelectThread(thread.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors ${
                  selected
                    ? 'bg-white dark:bg-[#171B24] border border-slate-200 dark:border-white/[0.08] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium truncate">{thread.title}</span>
                  <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                    {thread.updatedAt}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {thread.summary}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Conversational Stage */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#0B0D11]">
        {/* Voice & Interaction Toolbar */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-4 bg-slate-50/40 dark:bg-[#0F1218]">
          <div className="flex items-center gap-4 min-w-0">
            <VoiceOrb
              voiceState={voiceState}
              aiStatus={aiStatus}
              accentPalette={accentPalette}
              size="md"
              onToggleVoice={onToggleVoice}
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {activeThread?.title ?? 'New Session'}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                {isListening ? `Listening: "${liveTranscript}"` : liveTranscript}
              </div>
            </div>
          </div>

          {/* Mode Segmented Control */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#161A23] border border-slate-200 dark:border-white/[0.06]">
            {(
              [
                { id: 'voice_text', label: 'Voice + Text' },
                { id: 'push_to_talk', label: 'Push-to-Talk' },
                { id: 'text_only', label: 'Text Only' },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onChangeInteractionMode(mode.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  interactionMode === mode.id
                    ? 'bg-white dark:bg-[#222836] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {!activeThread || activeThread.messages.length === 0 ? (
            <div className="max-w-xl mx-auto py-12 text-center space-y-4">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Start a local command conversation by speaking or choosing a starter command below.
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt, 'text')}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeThread.messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-400 dark:text-slate-500">
                    <span className="font-medium text-slate-600 dark:text-slate-300">
                      {isUser ? 'You' : 'NOVA'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{msg.modality}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-2xl px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      isUser
                        ? 'bg-slate-900 text-white dark:bg-cyan-500/15 dark:text-slate-100 border border-transparent dark:border-cyan-400/25'
                        : 'bg-slate-50 dark:bg-[#131720] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/[0.07]'
                    }`}
                  >
                    <p>{msg.content}</p>

                    {msg.stagedAction && (
                      <div className="mt-3 pt-3 border-t border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <Terminal className="w-4 h-4 text-cyan-500 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-slate-900 dark:text-white truncate">
                              {msg.stagedAction.label}
                            </div>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                              {msg.stagedAction.target}
                            </div>
                          </div>
                        </div>

                        {msg.stagedAction.status === 'awaiting_confirmation' ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onConfirmStagedAction(msg.stagedAction!.id, true)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => onConfirmStagedAction(msg.stagedAction!.id, false)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.06] transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                            {msg.stagedAction.status === 'completed' ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Staged / Confirmed
                              </>
                            ) : (
                              <>
                                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                                Cancelled
                              </>
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Composer Bar */}
        <div className="p-4 border-t border-slate-200 dark:border-white/[0.07] bg-slate-50/50 dark:bg-[#0E1117]">
          <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex items-center gap-2.5">
            {interactionMode !== 'text_only' && (
              <button
                type="button"
                onClick={onToggleVoice}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                className={`h-11 px-3.5 rounded-xl flex items-center gap-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isListening
                    ? 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                    : 'border border-slate-200 dark:border-white/10 bg-white dark:bg-[#151922] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span className="hidden sm:inline">{isListening ? 'Listening' : 'Speak'}</span>
              </button>
            )}

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isOnline
                  ? 'Ask NOVA or issue a desktop command...'
                  : 'Local AI is currently offline...'
              }
              className="flex-1 h-11 px-4 rounded-xl border border-slate-200 dark:border-white/[0.09] bg-white dark:bg-[#151922] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/60"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="h-11 px-4 rounded-xl bg-slate-900 text-white dark:bg-cyan-500 dark:text-slate-950 text-xs font-semibold hover:bg-slate-800 dark:hover:bg-cyan-400 disabled:opacity-40 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
