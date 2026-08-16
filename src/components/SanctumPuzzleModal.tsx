import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Sun, Moon, Flower, X, Key, ShieldCheck, Skull } from 'lucide-react';
import { EndingType } from '../types';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface SanctumPuzzleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEnding: (ending: EndingType) => void;
}

export const SanctumPuzzleModal: React.FC<SanctumPuzzleModalProps> = ({
  isOpen,
  onClose,
  onSelectEnding,
}) => {
  const [sunRot, setSunRot] = useState(0);
  const [lotusRot, setLotusRot] = useState(90);
  const [moonRot, setMoonRot] = useState(180);

  const isAligned = sunRot % 360 === 0 && lotusRot % 360 === 0 && moonRot % 360 === 0;

  const rotateGlyph = (type: 'SUN' | 'LOTUS' | 'MOON') => {
    horrorAudio.playTempleBell('LOW');
    if (type === 'SUN') setSunRot((prev) => prev + 90);
    if (type === 'LOTUS') setLotusRot((prev) => prev + 90);
    if (type === 'MOON') setMoonRot((prev) => prev + 90);
  };

  if (!isOpen) return null;

  return (
    <div id="sanctum-puzzle-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-3xl bg-[#0e0c0a] border border-[#2e251c] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2.5 rounded-2xl bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/30 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E5E1D8] font-cinzel">
                Underground Trinity Sanctum Seal
              </h2>
              <p className="text-xs text-[#ff8040] font-khmer">
                ត្រាសម្ងាត់សក្ការៈទាំង ៣ ក្រោមកម្រាលថ្មវត្ត
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#A89F91] hover:text-[#E5E1D8] hover:bg-[#1f1a14] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Narrative Context */}
        <p className="text-xs text-[#E5E1D8] leading-relaxed max-w-xl mx-auto font-serif-display">
          Neang Srey\'s ethereal spirit floats above the ancient stone altar. The three sacred seals (Sun of Wisdom, Lotus of Purity, Crescent of Release) require alignment to resolve the 50-year-old pagoda curse.
        </p>

        {/* 3 Interactive Rotating Glyphs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-3">
          {/* 1. Sun Glyph */}
          <div className="p-5 rounded-2xl bg-[#14110d]/90 border border-[#2e251c] flex flex-col items-center space-y-3 shadow-lg">
            <button
              onClick={() => rotateGlyph('SUN')}
              className="p-4 rounded-full bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/40 hover:scale-105 transition transform shadow-md shadow-[#ff4e00]/10"
              style={{ transform: `rotate(${sunRot}deg)` }}
            >
              <Sun className="w-8 h-8" />
            </button>
            <div>
              <h4 className="text-xs font-bold text-[#E5E1D8]">Sun of Wisdom</h4>
              <p className="text-[11px] text-[#ff8040] font-khmer">ព្រះអាទិត្យប្រាជ្ញា</p>
              <span className={`text-[10px] mt-1 inline-block ${sunRot % 360 === 0 ? 'text-[#ffaa00] font-bold' : 'text-[#7D7569]'}`}>
                {sunRot % 360 === 0 ? '✓ Aligned (0°)' : `${sunRot % 360}°`}
              </span>
            </div>
          </div>

          {/* 2. Lotus Glyph */}
          <div className="p-5 rounded-2xl bg-[#14110d]/90 border border-[#2e251c] flex flex-col items-center space-y-3 shadow-lg">
            <button
              onClick={() => rotateGlyph('LOTUS')}
              className="p-4 rounded-full bg-[#1f1a14] text-[#ff7744] border border-[#ff7744]/40 hover:scale-105 transition transform shadow-md shadow-[#ff7744]/10"
              style={{ transform: `rotate(${lotusRot}deg)` }}
            >
              <Flower className="w-8 h-8" />
            </button>
            <div>
              <h4 className="text-xs font-bold text-[#E5E1D8]">Lotus of Purity</h4>
              <p className="text-[11px] text-[#ff7744] font-khmer">ផ្កាឈូកបរិសុទ្ធ</p>
              <span className={`text-[10px] mt-1 inline-block ${lotusRot % 360 === 0 ? 'text-[#ffaa00] font-bold' : 'text-[#7D7569]'}`}>
                {lotusRot % 360 === 0 ? '✓ Aligned (0°)' : `${lotusRot % 360}°`}
              </span>
            </div>
          </div>

          {/* 3. Moon Glyph */}
          <div className="p-5 rounded-2xl bg-[#14110d]/90 border border-[#2e251c] flex flex-col items-center space-y-3 shadow-lg">
            <button
              onClick={() => rotateGlyph('MOON')}
              className="p-4 rounded-full bg-[#1f1a14] text-[#e59500] border border-[#e59500]/40 hover:scale-105 transition transform shadow-md shadow-[#e59500]/10"
              style={{ transform: `rotate(${moonRot}deg)` }}
            >
              <Moon className="w-8 h-8" />
            </button>
            <div>
              <h4 className="text-xs font-bold text-[#E5E1D8]">Crescent of Release</h4>
              <p className="text-[11px] text-[#e59500] font-khmer">ព្រះចន្ទរំដោះកម្ម</p>
              <span className={`text-[10px] mt-1 inline-block ${moonRot % 360 === 0 ? 'text-[#ffaa00] font-bold' : 'text-[#7D7569]'}`}>
                {moonRot % 360 === 0 ? '✓ Aligned (0°)' : `${moonRot % 360}°`}
              </span>
            </div>
          </div>
        </div>

        {/* Ending Decision Trigger */}
        <div className="border-t border-[#2e251c] pt-5 space-y-3">
          <h3 className="text-xs font-bold text-[#A89F91] uppercase tracking-wider">
            Choose Dara\'s Final Action:
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {/* Ending A: Escape */}
            <button
              onClick={() => onSelectEnding('ESCAPE')}
              className="p-4 rounded-2xl bg-[#14110d] hover:bg-[#1f1a14] border border-[#2e251c] hover:border-[#ff4e00]/60 transition group space-y-1.5 shadow-md cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#ff8040]">
                <Key className="w-4 h-4" />
                <span>Ending A: Escape</span>
              </div>
              <p className="text-xs text-[#E5E1D8] font-medium font-serif-display">Flee the village alone into the night.</p>
              <p className="text-[11px] text-[#7D7569] font-khmer">រត់គេចចេញពីភូមិ</p>
            </button>

            {/* Ending B: Save Sreyneang / Break Curse */}
            <button
              onClick={() => onSelectEnding('SAVE_SREYNEANG')}
              className={`p-4 rounded-2xl border transition group space-y-1.5 shadow-md cursor-pointer ${
                isAligned
                  ? 'bg-[#24170e] hover:bg-[#331f13] border-[#ff4e00] text-[#E5E1D8] shadow-xl shadow-[#ff4e00]/20'
                  : 'bg-[#14110d]/50 border-[#2e251c] hover:border-[#ff4e00]/40'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#ff4e00]">
                <ShieldCheck className="w-4 h-4" />
                <span>Ending B: Break Curse</span>
              </div>
              <p className="text-xs text-[#E5E1D8] font-medium font-serif-display">Recite the ritual chant and liberate Sreyneang.</p>
              <p className="text-[11px] text-[#ff8040] font-khmer">រំដោះបណ្តាសា និងសង្គ្រោះស្រីនាង</p>
            </button>

            {/* Ending C: Bound by Shadows */}
            <button
              onClick={() => onSelectEnding('TRAPPED_SPIRIT')}
              className="p-4 rounded-2xl bg-[#14110d] hover:bg-[#20100d] border border-[#2e251c] hover:border-[#c92a2a] transition group space-y-1.5 shadow-md cursor-pointer"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#ff4e00]">
                <Skull className="w-4 h-4" />
                <span>Ending C: Become Spirit</span>
              </div>
              <p className="text-xs text-[#E5E1D8] font-medium font-serif-display">Surrender to the pagoda shadows forever.</p>
              <p className="text-[11px] text-[#7D7569] font-khmer">ជាប់បណ្តាសាក្លាយជាព្រលឹង</p>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
