import React from 'react';
import { motion } from 'motion/react';
import { Play, HelpCircle } from 'lucide-react';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface TitleScreenProps {
  onStartGame: () => void;
  onOpenJournal: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  onOpenJournal,
}) => {
  const [showControlsGuide, setShowControlsGuide] = React.useState(false);

  const handleStart = () => {
    horrorAudio.init();
    horrorAudio.playTempleBell('LOW');
    horrorAudio.playTroSauWail(1.8);
    onStartGame();
  };

  return (
    <div id="title-screen" className="fixed inset-0 z-50 flex flex-col items-center justify-between p-6 sm:p-12 bg-[#03070b] text-[#E5E1D8] overflow-hidden select-none">
      {/* Original Cambodian environment key art */}
      <img
        src="/assets/images/pagoda-title-background.png"
        alt="A moonlit Cambodian village and old Khmer pagoda"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02] title-key-art"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,7,12,.28)_0%,rgba(2,5,8,.08)_42%,rgba(2,4,6,.74)_100%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_25%,rgba(1,3,5,.62)_100%)] pointer-events-none" />
      <div className="vignette-overlay absolute inset-0 pointer-events-none" />
      <div className="grain-overlay absolute inset-0 pointer-events-none" />

      {/* Top Bar: Language & Branding */}
      <div className="relative z-10 w-full flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#d59b45] shadow-sm shadow-[#d59b45]/80 animate-pulse" />
          <span className="text-xs font-mono text-[#A89F91] tracking-widest uppercase">
            A CAMBODIAN SUPERNATURAL HORROR STORY
          </span>
        </div>

        <button
          onClick={() => setShowControlsGuide(!showControlsGuide)}
          className="flex items-center gap-2 px-3.5 py-1.5 bg-[#14110d]/90 hover:bg-[#1f1a14] border border-[#2e251c] hover:border-[#3d3226] text-xs text-[#E5E1D8] rounded-xl backdrop-blur-md transition shadow-md"
        >
          <HelpCircle className="w-4 h-4 text-[#ff4e00]" />
          <span>Controls & Gameplay Guide</span>
        </button>
      </div>

      {/* Center Main Title & Atmosphere */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-5 max-w-3xl mx-auto my-auto rounded-[2rem] px-8 py-9 sm:px-14 bg-[#03070b]/35 border border-[#d6b36a]/15 backdrop-blur-[2px] shadow-2xl shadow-black/50">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0 }}
          className="space-y-3"
        >
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[#e2bd73] font-khmer tracking-wide drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
            ស្រមោលនៅវត្ត
          </h2>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-[#f0eadc] font-cinzel tracking-[0.12em] drop-shadow-[0_4px_16px_rgba(0,0,0,1)]">
            SHADOWS OF THE PAGODA
          </h1>
          <p className="text-xs sm:text-sm text-[#A89F91] max-w-lg mx-auto leading-relaxed pt-1 font-serif-display">
            A realistic first-person Cambodian psychological horror game. Investigate rural village secrets, ancient temple bells, and the tragic spirit of Neang Srey.
          </p>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-3.5 pt-4 w-full max-w-md justify-center"
        >
          <button
            id="btn-start-game"
            onClick={handleStart}
            className="w-full sm:w-auto px-8 py-3.5 bg-[#bd7b35] hover:bg-[#d89a4f] text-[#090704] font-bold rounded-xl text-sm transition shadow-xl shadow-black/40 border border-[#f0cb82]/30 flex items-center justify-center gap-2 group cursor-pointer tracking-wide"
          >
            <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
            <span>Enter the Village</span>
          </button>

        </motion.div>

        {/* 17s Voicemail Hook Snippet */}
        <div className="p-3.5 bg-[#0e0c0a]/80 border border-[#2e251c] rounded-xl text-[11px] text-[#A89F91] italic max-w-md font-serif-display">
          "Brother... don\'t come to the pagoda after midnight..." — Sreyneang
        </div>
      </div>

      {/* Bottom Controls / Features Bar */}
      <div className="relative z-10 w-full flex flex-wrap items-center justify-between gap-4 text-xs text-[#7D7569] border-t border-[#1f1a14] pt-4">
        <div className="flex items-center gap-4">
          <span>🎧 Headphones Highly Recommended</span>
          <span>⚡ WebGL 3D Powered</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Cambodian Rural Setting</span>
          <span>•</span>
          <span>3 Alternate Endings</span>
        </div>
      </div>

      {/* Controls Guide Modal Popup */}
      {showControlsGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-[#0e0c0a] border border-[#2e251c] rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-4 text-left shadow-2xl">
            <h3 className="text-base font-bold text-[#E5E1D8] font-cinzel">
              First-Person Controls & Stealth Guide
            </h3>
            <div className="space-y-2.5 text-xs text-[#A89F91] leading-relaxed">
              <p><strong className="text-[#ff4e00]">[WASD / Arrows]:</strong> Walk around the village & pagoda</p>
              <p><strong className="text-[#ff4e00]">[Mouse / Look]:</strong> Look around (Click screen to lock cursor)</p>
              <p><strong className="text-[#ff4e00]">[Shift]:</strong> Sprint (Drains stamina)</p>
              <p><strong className="text-[#ff4e00]">[C / Ctrl]:</strong> Crouch (Quiet movement)</p>
              <p><strong className="text-[#ff4e00]">[F]:</strong> Toggle Flashlight (Turn off when ghost is near!)</p>
              <p><strong className="text-[#ff4e00]">[E / Click]:</strong> Interact with objects, doors, bells, notes</p>
              <p><strong className="text-[#ff4e00]">[R]:</strong> Vintage Khmer Radio tuner</p>
              <p><strong className="text-[#ff4e00]">[Tab / J]:</strong> Open Investigation Journal & Voicemail</p>
              <p><strong className="text-[#ff4e00]">[Hiding]:</strong> Approach wardrobes or beds, press [E] to hide, hold [Space] to hold breath!</p>
            </div>
            <button
              onClick={() => setShowControlsGuide(false)}
              className="w-full py-2.5 bg-[#ff4e00] hover:bg-[#ff6622] text-[#050403] font-bold rounded-xl text-xs mt-3 transition shadow-md shadow-[#ff4e00]/20"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
