import React from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { LocalAIStatus, VoiceState } from '../types/nova';

interface VoiceOrbProps {
  voiceState: VoiceState;
  aiStatus: LocalAIStatus;
  accentPalette?: 'cyan-violet' | 'pure-cyan' | 'indigo-blue';
  size?: 'lg' | 'md';
  onToggleVoice: () => void;
}

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
  voiceState,
  aiStatus,
  accentPalette = 'cyan-violet',
  size = 'lg',
  onToggleVoice,
}) => {
  const isOnline = aiStatus === 'online';
  const isListening = voiceState === 'listening';
  const isProcessing = voiceState === 'processing';
  const isSpeaking = voiceState === 'speaking';
  const isActive = isListening || isProcessing || isSpeaking;

  const dimensions = size === 'lg' ? 'w-52 h-52 sm:w-56 sm:h-56' : 'w-32 h-32';
  const coreDimensions = size === 'lg' ? 'w-32 h-32' : 'w-20 h-20';

  const gradientPalette =
    accentPalette === 'pure-cyan'
      ? 'from-cyan-400/90 via-sky-500/80 to-blue-600/90'
      : accentPalette === 'indigo-blue'
        ? 'from-blue-400/90 via-indigo-500/80 to-violet-600/90'
        : 'from-cyan-400/90 via-blue-500/80 to-violet-600/90';

  const ambientGlow = !isOnline
    ? 'bg-slate-500/10'
    : isListening
      ? 'bg-cyan-500/25'
      : isProcessing
        ? 'bg-violet-500/25'
        : isSpeaking
          ? 'bg-blue-500/25'
          : 'bg-cyan-500/12';

  const stateLabel = !isOnline
    ? 'Local AI Offline'
    : isListening
      ? 'Listening for voice command'
      : isProcessing
        ? 'Routing local intent'
        : isSpeaking
          ? 'Speaking response'
          : 'Ready · Click orb to speak';

  return (
    <div className="flex flex-col items-center select-none">
      <button
        type="button"
        onClick={onToggleVoice}
        aria-label={isActive ? 'Stop voice capture' : 'Activate voice assistant'}
        className={`group relative flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-4 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#0B0D11] transition-transform duration-200 active:scale-95 ${dimensions}`}
      >
        {/* Subtle radial atmospheric halo */}
        <div
          className={`pointer-events-none absolute inset-2 rounded-full blur-2xl transition-opacity duration-500 ${ambientGlow} ${
            isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-90'
          }`}
        />

        {/* Outer precision geometric orbital ring */}
        <svg
          viewBox="0 0 220 220"
          className={`pointer-events-none absolute inset-0 w-full h-full ${
            isOnline ? (isActive ? 'nova-ring-slow' : 'opacity-60') : 'opacity-25'
          }`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="novaRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#3B82F6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <circle
            cx="110"
            cy="110"
            r="102"
            fill="none"
            stroke="url(#novaRingGrad)"
            strokeWidth="1"
            strokeDasharray={isActive ? '14 8 4 8' : '4 10'}
          />
          <circle
            cx="110"
            cy="110"
            r="88"
            fill="none"
            stroke="currentColor"
            className="text-slate-400/20 dark:text-white/10"
            strokeWidth="1"
          />
        </svg>

        {/* Counter-rotating secondary orbital arc */}
        <svg
          viewBox="0 0 220 220"
          className={`pointer-events-none absolute inset-0 w-full h-full ${
            isOnline && isActive ? 'nova-ring-reverse opacity-90' : 'opacity-35'
          }`}
          aria-hidden="true"
        >
          <path
            d="M 110 28 A 82 82 0 0 1 188 86"
            fill="none"
            stroke="#22D3EE"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={isOnline ? 0.75 : 0.2}
          />
          <path
            d="M 110 192 A 82 82 0 0 1 32 134"
            fill="none"
            stroke="#8B5CF6"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={isOnline ? 0.75 : 0.2}
          />
        </svg>

        {/* Core luminescent sphere */}
        <div
          className={`relative flex items-center justify-center rounded-full shadow-2xl transition-all duration-300 ${coreDimensions} ${
            !isOnline
              ? 'bg-slate-200 dark:bg-[#191D26] border border-slate-300 dark:border-white/10'
              : isListening
                ? `nova-orb-listen bg-gradient-to-br ${gradientPalette} border border-cyan-300/40`
                : `nova-orb-breathe bg-gradient-to-br ${gradientPalette} border border-white/20`
          }`}
        >
          {/* Inner glass sheen */}
          <div
            className={`absolute inset-1.5 rounded-full ${
              isOnline
                ? 'bg-gradient-to-b from-white/25 via-transparent to-black/30'
                : 'bg-gradient-to-b from-white/5 to-black/20'
            }`}
          />

          {/* Center acoustic waveform or icon */}
          <div className="relative z-10 flex items-center justify-center text-white">
            {!isOnline ? (
              <MicOff className="w-6 h-6 text-slate-500 dark:text-slate-400" />
            ) : isListening ? (
              <div className="flex items-center gap-1 h-7" aria-hidden="true">
                {[0, 120, 240, 160, 80].map((delay, idx) => (
                  <span
                    key={idx}
                    style={{ animationDelay: `${delay}ms` }}
                    className="nova-wave-bar w-1 h-6 rounded-full bg-white/95"
                  />
                ))}
              </div>
            ) : isSpeaking ? (
              <Volume2 className="w-7 h-7 text-white drop-shadow" />
            ) : (
              <Mic className="w-7 h-7 text-white/95 transition-transform duration-200 group-hover:scale-110" />
            )}
          </div>
        </div>
      </button>

      {size === 'lg' && (
        <p className="mt-2 text-xs font-medium tracking-wide text-slate-500 dark:text-slate-400">
          {stateLabel}
        </p>
      )}
    </div>
  );
};
