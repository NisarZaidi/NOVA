import React, { useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Layers,
  Monitor,
  ScanSearch,
  Send,
} from 'lucide-react';
import { VisionDetectedRegion } from '../types/nova';

interface VisionViewProps {
  regions: VisionDetectedRegion[];
  screenSharingEnabled: boolean;
  onToggleScreenSharing: () => void;
  onAskAboutScreen: (question: string) => void;
}

const CAPTURE_IMAGE_URL = '/src/assets/images/vision_desktop_capture_1797587583007.jpg';

export const VisionView: React.FC<VisionViewProps> = ({
  regions,
  screenSharingEnabled,
  onToggleScreenSharing,
  onAskAboutScreen,
}) => {
  const [selectedRegionId, setSelectedRegionId] = useState<string>(regions[0]?.id ?? '');
  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [captureInterval, setCaptureInterval] = useState<'on_demand' | '2s' | '5s'>('on_demand');
  const [displaySource, setDisplaySource] = useState('Display 1 (2560 × 1440)');
  const [screenQuestion, setScreenQuestion] = useState('');
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? regions[0];

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = screenQuestion.trim();
    if (!trimmed) return;
    onAskAboutScreen(trimmed);
    setScreenQuestion('');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 py-7 space-y-6">
      {/* User-Controlled Screen Sharing Header */}
      <section className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-2.5 rounded-lg ${
              screenSharingEnabled
                ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
                : 'bg-slate-100 dark:bg-white/[0.06] text-slate-500'
            }`}
          >
            {screenSharingEnabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              {screenSharingEnabled
                ? 'Screen Understanding Active (Local Buffer)'
                : 'Screen Sharing Paused by User'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Frames remain strictly in volatile local RAM and are never uploaded or written to disk unless saved.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Capture display source"
            value={displaySource}
            onChange={(e) => setDisplaySource(e.target.value)}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option>Display 1 (2560 × 1440)</option>
            <option>Active Window Only</option>
          </select>

          <select
            aria-label="Screen capture cadence"
            value={captureInterval}
            onChange={(e) => setCaptureInterval(e.target.value as 'on_demand' | '2s' | '5s')}
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
          >
            <option value="on_demand">Capture On-Demand</option>
            <option value="2s">Every 2s</option>
            <option value="5s">Every 5s</option>
          </select>

          <button
            type="button"
            onClick={onToggleScreenSharing}
            className={`h-9 px-4 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              screenSharingEnabled
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30 hover:bg-rose-500/20'
                : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
            }`}
          >
            {screenSharingEnabled ? 'Pause Screen Sharing' : 'Enable Screen Sharing'}
          </button>
        </div>
      </section>

      {/* Main Split: Screenshot Canvas + Visual Analysis Results */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Screenshot Preview Canvas (8 cols) */}
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.07] flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Monitor className="w-4 h-4 text-cyan-500" />
              <span>{displaySource}</span>
              <span className="text-slate-400" aria-hidden="true">·</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">
                LLaVA-NeXT 7B
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBoundingBoxes((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
                  showBoundingBoxes
                    ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{showBoundingBoxes ? 'Hide Regions' : 'Show Regions'}</span>
              </button>
            </div>
          </div>

          <div className="relative aspect-video bg-[#0B0D11] overflow-hidden">
            {!screenSharingEnabled ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-[#0D1016]">
                <EyeOff className="w-8 h-8 text-slate-500 mb-3" />
                <p className="text-sm font-medium text-slate-200">Screen Capture Paused</p>
                <p className="mt-1 text-xs text-slate-400 max-w-sm">
                  NOVA cannot see your desktop while screen sharing is turned off. Enable sharing above to inspect window regions.
                </p>
              </div>
            ) : imageLoadFailed ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#121620] to-[#0B0D11]">
                <Camera className="w-8 h-8 text-cyan-400 mb-3" />
                <p className="text-sm font-medium text-slate-200">Desktop Frame Buffer Preview</p>
                <p className="mt-1 text-xs text-slate-400">
                  3 interactive window regions ready for inspection.
                </p>
              </div>
            ) : (
              <img
                src={CAPTURE_IMAGE_URL}
                alt="Captured desktop workspace showing code editor, API documentation browser, and zsh terminal"
                referrerPolicy="no-referrer"
                onError={() => setImageLoadFailed(true)}
                className="w-full h-full object-cover"
              />
            )}

            {/* Interactive Detected Bounding Boxes */}
            {screenSharingEnabled &&
              showBoundingBoxes &&
              regions.map((region) => {
                const isSelected = region.id === selectedRegion?.id;
                return (
                  <button
                    key={region.id}
                    type="button"
                    onClick={() => setSelectedRegionId(region.id)}
                    style={{
                      left: `${region.bounds.x}%`,
                      top: `${region.bounds.y}%`,
                      width: `${region.bounds.w}%`,
                      height: `${region.bounds.h}%`,
                    }}
                    className={`absolute rounded-lg border-2 transition-colors text-left ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-400/10'
                        : 'border-white/25 bg-black/10 hover:border-cyan-300/60'
                    }`}
                  >
                    <span
                      className={`inline-block m-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-medium ${
                        isSelected
                          ? 'bg-cyan-400 text-slate-950'
                          : 'bg-slate-950/85 text-slate-200'
                      }`}
                    >
                      {region.confidence}
                    </span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Right: Visual Analysis Results (4 cols) */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#11141B] flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/[0.07] flex items-center gap-2">
            <ScanSearch className="w-4 h-4 text-violet-400" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Visual Analysis
            </h3>
          </div>

          {/* Detected Region Tabs */}
          <div className="p-3 border-b border-slate-200 dark:border-white/[0.07] space-y-1.5">
            {regions.map((region) => {
              const active = region.id === selectedRegion?.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-white/[0.08] dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="font-medium truncate">{region.label}</div>
                  <div className="text-[11px] font-mono opacity-75 truncate">
                    {region.windowTitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Region Details */}
          {selectedRegion && (
            <div className="p-5 space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Scene Summary
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                  {selectedRegion.summary}
                </p>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Extracted OCR Text
                </div>
                <pre className="mt-1.5 p-3 rounded-lg bg-slate-50 dark:bg-[#0B0D11] border border-slate-200 dark:border-white/[0.07] text-[11px] font-mono text-slate-700 dark:text-cyan-200 overflow-x-auto whitespace-pre-wrap">
                  {selectedRegion.extractedText}
                </pre>
              </div>

              <form onSubmit={handleAsk} className="pt-2 space-y-2">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Query Visual Context
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={screenQuestion}
                    onChange={(e) => setScreenQuestion(e.target.value)}
                    placeholder="Ask about selected window..."
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#0D1016] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-500/60"
                  />
                  <button
                    type="submit"
                    disabled={!screenQuestion.trim() || !screenSharingEnabled}
                    aria-label="Send vision query"
                    className="h-9 px-3 rounded-lg bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
