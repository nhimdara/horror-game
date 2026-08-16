import React from 'react';
import { motion } from 'motion/react';
import { Skull, RotateCcw, ShieldAlert } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  onRetry: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ isOpen, onRetry }) => {
  if (!isOpen) return null;

  return (
    <div id="gameover-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-[#0e0c0a] border border-[#ff4e00]/50 rounded-3xl p-8 shadow-2xl space-y-6 text-center"
      >
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="p-4 rounded-full bg-[#24100c] border border-[#ff4e00]/60 text-[#ff4e00] shadow-xl shadow-[#ff4e00]/20 animate-pulse">
            <Skull className="w-10 h-10" />
          </div>
          <span className="px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#24170e] border border-[#ff4e00]/50 text-[#ff8040]">
            Caught by the Spirit
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-black text-[#ff4e00] font-cinzel tracking-wider">
            YOU WERE TAKEN
          </h2>
          <p className="text-sm text-[#ff8040] font-khmer">
            អ្នកត្រូវបានវិញ្ញាណនាងស្រីចាប់ខ្លួន
          </p>
        </div>

        <p className="text-xs text-[#E5E1D8] leading-relaxed max-w-sm mx-auto font-serif-display">
          Neang Srey\'s icy touch dragged Dara into the darkness. Remember to turn off your flashlight [F] and hide inside wardrobes or under stilt beds when you hear her Tro Sau wails or footsteps!
        </p>

        <div className="pt-2">
          <button
            onClick={onRetry}
            className="w-full flex items-center justify-center gap-2 py-3 bg-[#ff4e00] hover:bg-[#ff6622] text-[#050403] font-bold rounded-2xl text-xs transition shadow-xl shadow-[#ff4e00]/25 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again from Checkpoint</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
