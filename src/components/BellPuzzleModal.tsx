import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Bell, X, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface BellPuzzleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPuzzleSolved: () => void;
}

export const BellPuzzleModal: React.FC<BellPuzzleModalProps> = ({
  isOpen,
  onClose,
  onPuzzleSolved,
}) => {
  const [struckSequence, setStruckSequence] = useState<('LOW' | 'HIGH' | 'MED')[]>([]);
  const [isSolved, setIsSolved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Correct sequence according to the Abbott's Chronicle: LOW -> HIGH -> MED
  const CORRECT_SEQUENCE: ('LOW' | 'HIGH' | 'MED')[] = ['LOW', 'HIGH', 'MED'];

  const handleStrike = (tone: 'LOW' | 'HIGH' | 'MED') => {
    if (isSolved) return;

    horrorAudio.playTempleBell(tone);
    const newSeq = [...struckSequence, tone];
    setStruckSequence(newSeq);
    setErrorMessage(null);

    // Check progress
    if (newSeq.length === CORRECT_SEQUENCE.length) {
      const isMatch = newSeq.every((val, idx) => val === CORRECT_SEQUENCE[idx]);
      if (isMatch) {
        setIsSolved(true);
        horrorAudio.playPuzzleSuccess();
        setTimeout(() => {
          onPuzzleSolved();
        }, 1600);
      } else {
        setErrorMessage('The bronze bells resonated with discord. The order was incorrect.');
        horrorAudio.playTroSauWail(1.0);
        setTimeout(() => {
          setStruckSequence([]);
          setErrorMessage(null);
        }, 1800);
      }
    }
  };

  const resetSequence = () => {
    setStruckSequence([]);
    setErrorMessage(null);
  };

  if (!isOpen) return null;

  return (
    <div id="bell-puzzle-modal" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-[#0e0c0a] border border-[#2e251c] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-left">
            <div className="p-2.5 rounded-2xl bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/30 shadow-md">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E5E1D8] font-cinzel">
                Sacred Pagoda Bells Resonance
              </h2>
              <p className="text-xs text-[#A89F91] font-khmer">
                ល្បងប្រាជ្ញាទូងជួងសក្ការៈទាំង ៣ ក្នុងវត្តចាស់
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

        {/* Lore Clue */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#14110d] border border-[#2e251c] text-xs text-[#E5E1D8] italic leading-relaxed font-serif-display">
          "From the deepest roots of the Earth (Lowest), ascending to the soaring heavens (Highest), returning to the tranquil Soul in the center (Middle)..."
          <div className="text-[#ff4e00] font-khmer font-normal mt-1.5">
            - កំណត់ត្រាព្រះចៅអធិការ សុត (ឆ្នាំ ១៩៧៤)
          </div>
        </div>

        {/* Interactive 3 Bronze Bells */}
        <div className="grid grid-cols-3 gap-4 py-3">
          {[
            { id: 'LOW', label: 'Bronze Bell of Earth', labelKhmer: 'ជួងផែនដី (សំឡេងទាប)', pitch: 'Low Pitch', size: 'w-24 h-28' },
            { id: 'HIGH', label: 'Bronze Bell of Wind', labelKhmer: 'ជួងខ្យល់ (សំឡេងខ្ពស់)', pitch: 'High Pitch', size: 'w-18 h-22' },
            { id: 'MED', label: 'Bronze Bell of Soul', labelKhmer: 'ជួងវិញ្ញាណ (កណ្តាល)', pitch: 'Medium Pitch', size: 'w-20 h-24' },
          ].map((bell) => (
            <button
              key={bell.id}
              onClick={() => handleStrike(bell.id as any)}
              className="flex flex-col items-center justify-between p-4 sm:p-5 rounded-2xl bg-[#14110d]/90 hover:bg-[#1f1a14] border border-[#2e251c] hover:border-[#ff4e00]/60 transition group cursor-pointer shadow-xl space-y-3"
            >
              <div className="p-3 rounded-full bg-[#1f1a14] group-hover:bg-[#ff4e00]/20 text-[#ff4e00] border border-[#2e251c] group-hover:border-[#ff4e00]/50 transition">
                <Bell className="w-8 h-8 group-hover:scale-110 transition-transform" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#E5E1D8]">{bell.label}</h4>
                <p className="text-[11px] text-[#ff8040] font-khmer mt-0.5">{bell.labelKhmer}</p>
                <span className="inline-block mt-2 px-2.5 py-0.5 text-[10px] rounded-lg bg-[#1f1a14] text-[#A89F91] border border-[#2e251c]">
                  {bell.pitch}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Sequence Progress Tracker */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-center gap-3">
            {[0, 1, 2].map((idx) => {
              const item = struckSequence[idx];
              return (
                <div
                  key={idx}
                  className={`w-11 h-11 rounded-2xl border flex items-center justify-center text-xs font-bold font-mono transition-all ${
                    item
                      ? 'bg-[#ff4e00]/20 border-[#ff4e00] text-[#ff8040] shadow-md shadow-[#ff4e00]/20'
                      : 'bg-[#14110d] border-[#2e251c] text-[#7D7569]'
                  }`}
                >
                  {item ? item[0] : idx + 1}
                </div>
              );
            })}
          </div>

          {errorMessage && (
            <p className="text-xs text-[#ff4e00] font-semibold animate-pulse">{errorMessage}</p>
          )}

          {isSolved && (
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#ffaa00] pt-2 animate-bounce">
              <Sparkles className="w-4 h-4" />
              <span>Resonance Achieved! The secret stone floor hatch has opened in the pagoda.</span>
            </div>
          )}
        </div>

        {/* Reset */}
        <div className="flex justify-center pt-1">
          <button
            onClick={resetSequence}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#14110d] hover:bg-[#1f1a14] text-[#A89F91] hover:text-[#E5E1D8] rounded-xl text-xs font-medium border border-[#2e251c] transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Strike Order</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
