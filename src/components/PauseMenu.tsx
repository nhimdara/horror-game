import React from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, BookOpen } from 'lucide-react';

interface PauseMenuProps {
  isOpen: boolean;
  onResume: () => void;
  onRestart: () => void;
  onOpenJournal: () => void;
  currentChapterId: number;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  isOpen,
  onResume,
  onRestart,
  onOpenJournal,
  currentChapterId,
}) => {
  if (!isOpen) return null;

  return (
    <div id="pause-menu-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-[#0e0c0a] border border-[#2e251c] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center"
      >
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#E5E1D8] font-cinzel">
            Shadows of the Pagoda
          </h2>
          <p className="text-xs text-[#ff4e00] font-khmer">
            ស្រមោលនៅវត្ត • ផ្អាកបណ្តោះអាសន្ន
          </p>
          <p className="text-[11px] text-[#A89F91]">Current: Chapter {currentChapterId}</p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#ff4e00] hover:bg-[#ff6622] text-[#050403] font-bold rounded-2xl text-xs transition shadow-xl shadow-[#ff4e00]/25 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Investigation</span>
          </button>

          <button
            onClick={onOpenJournal}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#14110d] hover:bg-[#1f1a14] text-[#E5E1D8] border border-[#2e251c] hover:border-[#ff4e00]/40 rounded-2xl text-xs font-semibold transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-[#e59500]" />
            <span>Investigation Journal & Voicemail</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#14110d] hover:bg-[#24100c] text-[#A89F91] hover:text-[#ff8040] border border-[#2e251c] hover:border-[#c92a2a] rounded-2xl text-xs font-semibold transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart from Chapter 1</span>
          </button>
        </div>

        <p className="text-[11px] text-[#7D7569] italic font-serif-display">
          Press ESC or click Resume to return to the Cambodian horror world.
        </p>
      </motion.div>
    </div>
  );
};
