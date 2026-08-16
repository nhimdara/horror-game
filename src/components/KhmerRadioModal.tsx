import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Radio, X, Volume2, Sparkles, AlertCircle } from 'lucide-react';
import { RADIO_STATIONS } from '../data/gameData';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface KhmerRadioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFrequencyDiscovered?: (freq: number) => void;
}

export const KhmerRadioModal: React.FC<KhmerRadioModalProps> = ({
  isOpen,
  onClose,
  onFrequencyDiscovered,
}) => {
  const [frequency, setFrequency] = useState(700); // Current dial kHz
  const [activeStation, setActiveStation] = useState<(typeof RADIO_STATIONS)[0] | null>(null);

  useEffect(() => {
    if (isOpen) {
      horrorAudio.startRadioStatic(0.4);
    } else {
      horrorAudio.stopRadioStatic();
    }
    return () => {
      horrorAudio.stopRadioStatic();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    // Check if frequency is close (within 25 kHz) to any station
    const matched = RADIO_STATIONS.find((s) => Math.abs(s.frequency - frequency) <= 30);
    setActiveStation(matched || null);

    // Audio tuning feedback
    if (matched) {
      horrorAudio.startRadioStatic(0.12);
      if (matched.frequency === 1340) {
        // Ghost EVP frequency!
        horrorAudio.playGhostWhisper();
        horrorAudio.playTroSauWail(1.2);
        if (onFrequencyDiscovered) onFrequencyDiscovered(1340);
      }
    } else {
      horrorAudio.startRadioStatic(0.35);
    }
  }, [frequency, isOpen, onFrequencyDiscovered]);

  if (!isOpen) return null;

  return (
    <div id="radio-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl bg-[#0e0c0a] border border-[#2e251c] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
      >
        {/* Vintage Wood Finish Border Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-[#8c2d19] via-[#ff4e00] to-[#8c2d19]" />

        {/* Modal Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/30 shadow-md">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E5E1D8] font-cinzel">
                Khmer Transistor Radio
              </h2>
              <p className="text-xs text-[#A89F91] font-khmer">
                វិទ្យុត្រង់ស៊ីស្ទ័របុរាណ • រលកធាតុអាកាស AM
              </p>
            </div>
          </div>

          <button
            id="btn-close-radio"
            onClick={onClose}
            className="p-2 text-[#A89F91] hover:text-[#E5E1D8] hover:bg-[#1f1a14] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Radio Dial Housing */}
        <div className="p-6 bg-gradient-to-b from-[#14110d] to-[#080605] rounded-3xl border border-[#2e251c] shadow-inner space-y-6">
          {/* Signal Indicator & Dial Scale */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#A89F91]">AM TUNER DIAL (kHz)</span>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[#7D7569]">SIGNAL:</span>
                <div
                  className={`w-3 h-3 rounded-full border transition-all duration-300 ${
                    activeStation
                      ? activeStation.type === 'GHOST_EVP'
                        ? 'bg-[#ff4e00] border-[#ff8040] shadow-lg shadow-[#ff4e00]/60 animate-pulse'
                        : 'bg-[#ffaa00] border-[#ffcc44] shadow-lg shadow-[#ffaa00]/50'
                      : 'bg-[#1f1a14] border-[#2e251c]'
                  }`}
                />
              </div>
            </div>

            {/* Glowing Frequency Needle Bar */}
            <div className="relative h-16 bg-[#050403] rounded-2xl border border-[#2e251c] p-2 overflow-hidden flex items-center shadow-inner">
              {/* Dial markings */}
              <div className="w-full flex justify-between px-3 text-[10px] font-mono text-[#7D7569]">
                <span>530</span>
                <span>680</span>
                <span>800</span>
                <span>920</span>
                <span>1100</span>
                <span>1340</span>
                <span>1600</span>
              </div>

              {/* Moving Red Tuning Needle */}
              <div
                className="absolute top-1 bottom-1 w-1 bg-[#ff4e00] shadow-lg shadow-[#ff4e00]/90 rounded-full transition-all duration-75"
                style={{
                  left: `${((frequency - 530) / (1600 - 530)) * 94 + 3}%`,
                }}
              />
            </div>
          </div>

          {/* Tuner Slider Control */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#E5E1D8]">
              <span>Frequency:</span>
              <span className="text-base font-mono font-bold text-[#ff4e00]">{frequency} kHz</span>
            </div>
            <input
              id="radio-tuner-slider"
              type="range"
              min="530"
              max="1600"
              step="5"
              value={frequency}
              onChange={(e) => setFrequency(parseInt(e.target.value))}
              className="w-full h-3 bg-[#1f1a14] rounded-lg appearance-none cursor-pointer accent-[#ff4e00]"
            />
          </div>

          {/* Quick Frequency Buttons */}
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              onClick={() => setFrequency(680)}
              className="px-3 py-1.5 bg-[#14110d] hover:bg-[#1f1a14] border border-[#2e251c] text-[#A89F91] hover:text-[#E5E1D8] rounded-xl text-xs font-mono transition"
            >
              680 kHz
            </button>
            <button
              onClick={() => setFrequency(920)}
              className="px-3 py-1.5 bg-[#14110d] hover:bg-[#1f1a14] border border-[#2e251c] text-[#A89F91] hover:text-[#E5E1D8] rounded-xl text-xs font-mono transition"
            >
              920 kHz
            </button>
            <button
              onClick={() => setFrequency(1340)}
              className="px-3 py-1.5 bg-[#24170e] hover:bg-[#331f13] text-[#ff8040] border border-[#ff4e00]/50 rounded-xl text-xs font-mono transition shadow-sm"
            >
              1340 kHz (EVP)
            </button>
          </div>
        </div>

        {/* Station Broadcast Content Box */}
        <div className="p-5 rounded-2xl bg-[#14110d]/90 border border-[#2e251c] min-h-[110px] flex flex-col justify-center space-y-2 shadow-lg">
          {activeStation ? (
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#ff4e00] mb-1">
                <Volume2 className="w-4 h-4" />
                <span>{activeStation.name}</span>
              </div>
              <p className="text-xs text-[#E5E1D8] leading-relaxed italic font-serif-display">{activeStation.content}</p>
              <p className="text-xs text-[#e59500] font-khmer leading-relaxed border-t border-[#2e251c] pt-2 mt-2">
                {activeStation.contentKhmer}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 text-xs text-[#7D7569] italic py-4">
              <span>[Static hiss & radio crackles... tune slider to find frequencies]</span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
