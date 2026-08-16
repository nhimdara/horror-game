import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flashlight, BatteryCharging, Radio, BookOpen, Eye, ShieldAlert } from 'lucide-react';
import { ChapterInfo } from '../types';

interface HUDProps {
  batteryLevel: number;
  isFlashlightOn: boolean;
  onToggleFlashlight: () => void;
  onRechargeBattery: () => void;
  spareBatteriesCount: number;
  currentChapter: ChapterInfo;
  interactionPrompt: string | null;
  interactionPromptKhmer: string | null;
  tensionLevel: number; // 0 to 1
  isHiding: boolean;
  onOpenJournal: () => void;
  onOpenRadio: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  batteryLevel,
  isFlashlightOn,
  onToggleFlashlight,
  onRechargeBattery,
  spareBatteriesCount,
  currentChapter,
  interactionPrompt,
  interactionPromptKhmer,
  tensionLevel,
  isHiding,
  onOpenJournal,
  onOpenRadio,
  onPause,
}) => {
  const [showObjectives, setShowObjectives] = React.useState(true);

  // Determine battery color
  const batteryColor =
    batteryLevel > 50
      ? 'bg-[#ff4e00] text-[#ff4e00]'
      : batteryLevel > 20
      ? 'bg-[#e59500] text-[#e59500]'
      : 'bg-[#c92a2a] text-[#c92a2a] animate-pulse';

  return (
    <div id="game-hud" className="absolute inset-0 pointer-events-none z-10 flex min-w-0 flex-col justify-between overflow-hidden p-3 sm:p-4 lg:p-6">
      <div className="absolute inset-0 pointer-events-none opacity-30 grain-overlay" />
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(0,0,0,.28)_0%,transparent_16%,transparent_78%,rgba(0,0,0,.42)_100%)]" />
      {/* 1. Dynamic Tension Vignette Pulse when Ghost is near */}
      <div
        id="tension-vignette"
        className="absolute inset-0 transition-opacity duration-300 pointer-events-none"
        style={{
          background: `radial-gradient(circle at center, transparent 48%, rgba(125, 9, 7, ${tensionLevel * 0.72}) 100%)`,
          opacity: tensionLevel > 0 ? 1 : 0,
        }}
      />

      {/* 2. Top Header Bar */}
      <div id="hud-top-bar" className="flex min-w-0 items-start justify-between gap-3 w-full pointer-events-auto">
        {/* Left: Current Chapter & Objectives */}
        <div id="hud-chapter-card" className="w-[20rem] max-w-[calc(100vw-1.5rem)] shrink-0 overflow-hidden bg-[#071015]/88 backdrop-blur-xl border border-[#b88945]/30 rounded-[1.35rem] p-4 shadow-[0_18px_50px_rgba(0,0,0,.55)]">
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] rounded-full bg-[#b87528]/15 text-[#e6b66e] border border-[#b87528]/45">
                Chapter {currentChapter.id}
              </span>
              <h2 className="text-sm font-semibold leading-6 text-[#f1e8d8] font-khmer">
                {currentChapter.titleKhmer}
              </h2>
            </div>
            <button
              id="btn-toggle-objectives"
              onClick={() => setShowObjectives(!showObjectives)}
              className="text-xs text-[#A89F91] hover:text-[#E5E1D8] px-2 py-0.5 rounded-lg hover:bg-[#1f1a14] transition"
            >
              {showObjectives ? 'Hide' : 'Show'}
            </button>
          </div>

          <p className="text-[11px] uppercase tracking-[0.12em] text-[#9fa7a9] font-medium mb-2">{currentChapter.title}</p>

          <AnimatePresence>
            {showObjectives && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2.5 border-t border-[#b88945]/20 pt-3"
              >
                {currentChapter.objectives.map((obj) => (
                  <div key={obj.id} className="flex items-start gap-2.5 text-xs">
                    <div
                      className={`w-3.5 h-3.5 mt-0.5 rounded-full flex items-center justify-center text-[10px] ${
                        obj.completed
                          ? 'bg-[#ff4e00]/20 text-[#ff4e00] border border-[#ff4e00]/50'
                          : 'bg-[#10191d] text-[#7f8a8d] border border-[#6e5b40]/50'
                      }`}
                    >
                      {obj.completed ? '✓' : '•'}
                    </div>
                    <div className="flex-1">
                      <span className={obj.completed ? 'line-through text-[#737c7f]' : 'text-[#e8e5de] leading-5'}>
                        {obj.text}
                      </span>
                      <span className="block text-[11px] leading-5 text-[#9eaaa9] font-khmer">
                        {obj.textKhmer}
                      </span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Quick Action Controls */}
        <div id="hud-quick-buttons" className="ml-auto flex min-w-0 shrink items-center gap-1 rounded-2xl bg-[#071015]/75 border border-white/5 p-1 backdrop-blur-lg">
          <button
            id="btn-hud-radio"
            onClick={onOpenRadio}
            className="flex items-center gap-2 px-3 py-2 bg-transparent hover:bg-white/5 text-[#ddd9cf] rounded-xl text-xs font-medium transition"
          >
            <Radio className="w-4 h-4 text-[#ff4e00]" />
            <span className="hidden lg:inline">Radio [R]</span>
          </button>

          <button
            id="btn-hud-journal"
            onClick={onOpenJournal}
            className="flex items-center gap-2 px-3 py-2 bg-transparent hover:bg-white/5 text-[#ddd9cf] rounded-xl text-xs font-medium transition"
          >
            <BookOpen className="w-4 h-4 text-[#e59500]" />
            <span className="hidden lg:inline">Journal [J]</span>
          </button>

          <button
            id="btn-hud-pause"
            onClick={onPause}
            className="px-3 py-2 bg-transparent hover:bg-white/5 text-[#929c9e] hover:text-white rounded-xl text-xs font-medium transition"
          >
            <span className="hidden sm:inline">Pause</span><span className="sm:hidden">II</span>
          </button>
        </div>
      </div>

      {/* 3. Center Screen: Crosshair & Interaction Prompts */}
      <div id="hud-center-screen" className="flex flex-col items-center justify-center my-auto">
        {/* Subtle Minimal Crosshair */}
        <div className="relative w-5 h-5 pointer-events-none mb-4 opacity-70 before:absolute before:left-1/2 before:top-0 before:h-2 before:w-px before:bg-[#e5c486] after:absolute after:left-0 after:top-1/2 after:h-px after:w-2 after:bg-[#e5c486]" />

        {/* Interaction Prompt Box */}
        <AnimatePresence>
          {interactionPrompt && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.95 }}
              className="bg-[#0e0c0a]/95 border border-[#ff4e00]/60 rounded-2xl px-6 py-3 text-center shadow-2xl backdrop-blur-md pointer-events-auto"
            >
              <p className="text-sm font-semibold text-[#E5E1D8]">{interactionPrompt}</p>
              {interactionPromptKhmer && (
                <p className="text-xs text-[#ff4e00] font-khmer mt-0.5">
                  {interactionPromptKhmer}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ghost Warning Indicator when chasing */}
        {tensionLevel > 0.6 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: [0.7, 1, 0.7], scale: [0.98, 1.02, 0.98] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            className="mt-4 flex items-center gap-2 px-4 py-2 bg-[#2a0e08]/90 border border-[#ff4e00] text-[#ff8040] rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-xl shadow-[#ff4e00]/20"
          >
            <ShieldAlert className="w-4 h-4 text-[#ff4e00]" />
            <span>Presence Detected • Find Hiding Spot!</span>
          </motion.div>
        )}
      </div>

      {/* 4. Bottom HUD: Flashlight Battery & Status */}
      <div id="hud-bottom-bar" className="flex items-end justify-between w-full pointer-events-auto">
        {/* Flashlight Indicator */}
        <div id="hud-flashlight-card" className="flex items-center gap-3.5 bg-[#071015]/82 backdrop-blur-xl border border-[#b88945]/25 rounded-2xl p-3 shadow-2xl">
          <button
            id="btn-hud-toggle-flashlight"
            onClick={onToggleFlashlight}
            className={`p-2.5 rounded-xl border transition ${
              isFlashlightOn
                ? 'bg-[#ff4e00]/20 text-[#ff4e00] border-[#ff4e00]/50 shadow-[#ff4e00]/20 shadow-md'
                : 'bg-[#14110d] text-[#7D7569] border-[#2e251c] hover:text-[#E5E1D8]'
            }`}
            title="Toggle Flashlight [F]"
          >
            <Flashlight className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-[#E5E1D8] mb-1">
              <span>Flashlight [F]</span>
              <span className={batteryLevel < 20 ? 'text-[#ff4e00] font-bold' : 'text-[#A89F91]'}>
                {Math.round(batteryLevel)}%
              </span>
            </div>

            {/* Battery Level Bar */}
            <div className="w-32 h-2.5 bg-[#14110d] rounded-full overflow-hidden border border-[#2e251c] p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-300 ${batteryColor.split(' ')[0]}`}
                style={{ width: `${Math.max(0, Math.min(100, batteryLevel))}%` }}
              />
            </div>
          </div>

          {/* Recharge Button if battery is low and spares available */}
          {spareBatteriesCount > 0 && batteryLevel < 80 && (
            <button
              id="btn-hud-recharge-battery"
              onClick={onRechargeBattery}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1f1a14] hover:bg-[#2d251d] border border-[#ff4e00]/40 text-[#ff4e00] rounded-xl text-xs font-semibold transition shadow-md"
            >
              <BatteryCharging className="w-3.5 h-3.5" />
              <span>Use Battery ({spareBatteriesCount})</span>
            </button>
          )}
        </div>

        {/* Hiding Indicator if currently hidden */}
        {isHiding && (
          <div id="hud-hiding-banner" className="flex items-center gap-2 px-4 py-2 bg-[#0e0c0a]/95 border border-[#ff4e00] text-[#ff8040] rounded-2xl text-xs font-bold backdrop-blur-md shadow-2xl animate-pulse">
            <Eye className="w-4 h-4 text-[#ff4e00]" />
            <span>HIDDEN • Press [E] or move to exit</span>
          </div>
        )}

        {/* Controls Reminder */}
        <div id="hud-controls-hint" className="hidden lg:flex items-center gap-3 text-[11px] text-[#7D7569] bg-[#0e0c0a]/70 px-3.5 py-1.5 rounded-xl border border-[#2e251c]">
          <span>[WASD] Move</span>
          <span>[Shift] Sprint</span>
          <span>[C] Crouch</span>
          <span>[F] Flashlight</span>
          <span>[E] Interact</span>
          <span>[R] Radio</span>
          <span>[Tab] Journal</span>
        </div>
      </div>
    </div>
  );
};
