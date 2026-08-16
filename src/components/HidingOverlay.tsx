import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Eye, Heart, ShieldAlert, ArrowLeft } from 'lucide-react';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface HidingOverlayProps {
  isHiding: boolean;
  spotName: string;
  onExitHiding: () => void;
}

export const HidingOverlay: React.FC<HidingOverlayProps> = ({
  isHiding,
  spotName,
  onExitHiding,
}) => {
  const [breathMeter, setBreathMeter] = useState(85); // 0 to 100
  const [isHoldingBreath, setIsHoldingBreath] = useState(false);

  useEffect(() => {
    if (!isHiding) return;

    const interval = window.setInterval(() => {
      if (isHoldingBreath) {
        setBreathMeter((prev) => Math.max(0, prev - 3));
      } else {
        setBreathMeter((prev) => Math.min(100, prev + 2));
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isHiding, isHoldingBreath]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsHoldingBreath(true);
      }
      if (e.code === 'KeyE') {
        onExitHiding();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        setIsHoldingBreath(false);
      }
    };

    if (isHiding) {
      window.addEventListener('keydown', handleKeyDown);
      window.addEventListener('keyup', handleKeyUp);
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isHiding, onExitHiding]);

  if (!isHiding) return null;

  return (
    <div id="hiding-overlay" className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-6">
      {/* Wooden Slats / Underbed Peek View Mask */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-[1px] flex flex-col justify-between">
        {/* Slats shadows */}
        <div className="h-16 bg-[#050403] border-b-4 border-[#1f1a14]" />
        <div className="h-24 bg-[#080605] my-auto border-y-2 border-[#1f1a14]" />
        <div className="h-16 bg-[#050403] border-t-4 border-[#1f1a14]" />
      </div>

      {/* Top Banner */}
      <div className="relative z-10 flex items-center justify-between pointer-events-auto">
        <div className="flex items-center gap-3 bg-[#0e0c0a]/95 border border-[#2e251c] rounded-2xl px-5 py-2.5 shadow-2xl">
          <Eye className="w-5 h-5 text-[#ff4e00] animate-pulse" />
          <div>
            <h3 className="text-xs font-bold text-[#E5E1D8] uppercase tracking-wider font-cinzel">
              Concealed: {spotName}
            </h3>
            <p className="text-[11px] text-[#A89F91] font-khmer">
              កំពុងពួន • កុំធ្វើចលនា ឬបើកពិល
            </p>
          </div>
        </div>

        <button
          onClick={onExitHiding}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#14110d] hover:bg-[#1f1a14] border border-[#2e251c] hover:border-[#ff4e00]/50 text-[#E5E1D8] rounded-2xl text-xs font-semibold shadow-2xl transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Hiding [E]</span>
        </button>
      </div>

      {/* Center Prompt & Breath Control Bar */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto space-y-4">
        {/* Tension Heartbeat */}
        <div className="flex items-center gap-2 bg-[#0e0c0a]/95 border border-[#ff4e00]/50 px-5 py-2.5 rounded-full shadow-2xl">
          <Heart className="w-4 h-4 text-[#ff4e00] animate-bounce" />
          <span className="text-xs font-mono text-[#ff8040]">
            {isHoldingBreath ? 'BREATH HELD (STEALTH)' : 'HEARTBEAT ELEVATED'}
          </span>
        </div>

        {/* Breath Meter */}
        <div className="w-64 space-y-1.5 text-center">
          <div className="flex justify-between text-[11px] text-[#E5E1D8] font-medium">
            <span>Hold Breath [Hold Space]</span>
            <span className={breathMeter < 25 ? 'text-[#ff4e00] font-bold animate-pulse' : 'text-[#A89F91]'}>
              {Math.round(breathMeter)}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#14110d] rounded-full border border-[#2e251c] overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-100 ${
                breathMeter > 40 ? 'bg-[#ff4e00]' : 'bg-[#c92a2a] animate-pulse'
              }`}
              style={{ width: `${breathMeter}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Hint */}
      <div className="relative z-10 text-center text-xs text-[#A89F91] font-medium pb-2 font-serif-display">
        <span>Listen carefully to the ghostly footsteps outside... Press [E] when clear to step out.</span>
      </div>
    </div>
  );
};
