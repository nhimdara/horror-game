import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Package,
  PhoneCall,
  MapPin,
  X,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Key,
  Flame,
  Flower,
  Zap,
  Battery,
  FileText,
} from 'lucide-react';
import { InventoryItem, NoteDocument } from '../types';
import { STORY_DOCUMENTS } from '../data/gameData';
import { horrorAudio } from '../audio/HorrorAudioEngine';

interface InventoryJournalProps {
  isOpen: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
  unlockedNotes: string[];
  currentChapterId: number;
}

export const InventoryJournal: React.FC<InventoryJournalProps> = ({
  isOpen,
  onClose,
  inventory,
  unlockedNotes,
  currentChapterId,
}) => {
  const [activeTab, setActiveTab] = useState<'INVENTORY' | 'VOICEMAIL' | 'CHRONICLES' | 'MAP'>('INVENTORY');
  const [isPlayingVoicemail, setIsPlayingVoicemail] = useState(false);
  const [voicemailTime, setVoicemailTime] = useState(0);

  // Simulated Voicemail audio playback
  React.useEffect(() => {
    let interval: number;
    if (isPlayingVoicemail) {
      interval = window.setInterval(() => {
        setVoicemailTime((prev) => {
          if (prev >= 17) {
            setIsPlayingVoicemail(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlayingVoicemail]);

  const toggleVoicemail = () => {
    if (!isPlayingVoicemail) {
      horrorAudio.playGhostWhisper();
      horrorAudio.playTroSauWail(1.5);
    }
    setIsPlayingVoicemail(!isPlayingVoicemail);
  };

  if (!isOpen) return null;

  const getItemIcon = (category: string) => {
    switch (category) {
      case 'KEY':
        return <Key className="w-5 h-5 text-[#ff4e00]" />;
      case 'OFFERING':
        return <Flower className="w-5 h-5 text-[#ff7744]" />;
      case 'PUZZLE':
        return <Zap className="w-5 h-5 text-[#e59500]" />;
      case 'BATTERY':
        return <Battery className="w-5 h-5 text-[#ff9900]" />;
      default:
        return <Package className="w-5 h-5 text-[#E5E1D8]" />;
    }
  };

  return (
    <div id="journal-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-4xl max-h-[90vh] bg-[#0e0c0a] border border-[#2e251c] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2e251c] bg-[#14110d]/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/30 shadow-md">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E5E1D8] font-cinzel">
                Dara\'s Investigation Journal
              </h2>
              <p className="text-xs text-[#A89F91] font-khmer">
                កំណត់ហេតុស្រាវជ្រាវរបស់ដារ៉ា • ភូមិ និងវត្តចាស់
              </p>
            </div>
          </div>

          <button
            id="btn-close-journal"
            onClick={onClose}
            className="p-2 text-[#A89F91] hover:text-[#E5E1D8] hover:bg-[#1f1a14] rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-[#2e251c] bg-[#0e0c0a]">
          {[
            { id: 'INVENTORY', label: 'Inventory & Items', icon: <Package className="w-4 h-4" /> },
            { id: 'VOICEMAIL', label: '17s Voicemail', icon: <PhoneCall className="w-4 h-4" /> },
            { id: 'CHRONICLES', label: 'Lore & Documents', icon: <FileText className="w-4 h-4" /> },
            { id: 'MAP', label: 'Village Map', icon: <MapPin className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 ${
                activeTab === tab.id
                  ? 'border-[#ff4e00] text-[#ff4e00] bg-[#14110d]'
                  : 'border-transparent text-[#7D7569] hover:text-[#E5E1D8] hover:bg-[#14110d]/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#0e0c0a]/60">
          {/* TAB 1: INVENTORY */}
          {activeTab === 'INVENTORY' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-[#14110d]/80 border border-[#2e251c] hover:border-[#ff4e00]/40 transition space-y-2 flex flex-col justify-between shadow-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div className="p-2.5 rounded-xl bg-[#1f1a14] border border-[#2e251c]">
                        {getItemIcon(item.category)}
                      </div>
                      <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-lg bg-[#1f1a14] text-[#A89F91] border border-[#2e251c]">
                        {item.category}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-semibold text-[#E5E1D8]">{item.name}</h4>
                      <p className="text-xs text-[#ff4e00] font-khmer mt-0.5">{item.nameKhmer}</p>
                      <p className="text-xs text-[#A89F91] mt-2 leading-relaxed font-serif-display">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: VOICEMAIL */}
          {activeTab === 'VOICEMAIL' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] shadow-2xl space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ff4e00]/15 border border-[#ff4e00]/40 flex items-center justify-center text-[#ff4e00]">
                      <PhoneCall className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#E5E1D8]">Sreyneang\'s Voicemail</h3>
                      <p className="text-xs text-[#A89F91]">Duration: 0:17 • Recorded before disappearance</p>
                    </div>
                  </div>

                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-[#24170e] text-[#ff4e00] border border-[#ff4e00]/50 animate-pulse">
                    PRIORITY EVIDENCE
                  </span>
                </div>

                {/* Simulated Audio Waveform Bar */}
                <div className="p-5 rounded-2xl bg-[#080605] border border-[#2e251c] space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#A89F91] font-mono">
                    <span>0:{voicemailTime.toString().padStart(2, '0')}</span>
                    <span>0:17</span>
                  </div>

                  {/* Waveform Bars */}
                  <div className="h-12 flex items-center justify-between gap-1 px-2">
                    {Array.from({ length: 32 }).map((_, i) => {
                      const isActive = (i / 32) * 17 <= voicemailTime;
                      const height = Math.sin(i * 0.4) * 60 + 40;
                      return (
                        <div
                          key={i}
                          className={`flex-1 rounded-full transition-all duration-150 ${
                            isActive ? 'bg-[#ff4e00] shadow-sm shadow-[#ff4e00]/50' : 'bg-[#1f1a14]'
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      );
                    })}
                  </div>

                  {/* Play / Pause Controls */}
                  <div className="flex items-center justify-center gap-4 pt-2">
                    <button
                      id="btn-play-voicemail"
                      onClick={toggleVoicemail}
                      className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#ff4e00] hover:bg-[#ff6622] text-[#050403] font-bold text-xs transition shadow-xl shadow-[#ff4e00]/25 cursor-pointer"
                    >
                      {isPlayingVoicemail ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                      <span>{isPlayingVoicemail ? 'Pause Audio' : 'Play Voicemail'}</span>
                    </button>

                    <button
                      id="btn-reset-voicemail"
                      onClick={() => setVoicemailTime(0)}
                      className="p-2.5 rounded-full bg-[#14110d] hover:bg-[#1f1a14] border border-[#2e251c] text-[#A89F91] hover:text-[#E5E1D8] transition"
                      title="Rewind to start"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Transcript */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#A89F91]">
                    Audio Transcript:
                  </h4>
                  <blockquote className="p-4 rounded-2xl bg-[#080605] border-l-4 border-[#ff4e00] text-[#E5E1D8] text-sm leading-relaxed italic font-serif-display">
                    {STORY_DOCUMENTS.voicemail.content}
                  </blockquote>
                  <blockquote className="p-4 rounded-2xl bg-[#080605] border-l-4 border-[#e59500] text-[#ff8040] font-khmer text-sm leading-relaxed">
                    {STORY_DOCUMENTS.voicemail.contentKhmer}
                  </blockquote>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHRONICLES */}
          {activeTab === 'CHRONICLES' && (
            <div className="space-y-4 max-w-3xl mx-auto">
              {Object.values(STORY_DOCUMENTS).map((doc) => {
                const isUnlocked = unlockedNotes.includes(doc.id) || doc.id === 'voicemail';
                return (
                  <div
                    key={doc.id}
                    className={`p-6 rounded-3xl border transition ${
                      isUnlocked
                        ? 'bg-[#14110d]/90 border-[#2e251c] shadow-2xl'
                        : 'bg-[#080605]/40 border-[#1f1a14] opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-base font-bold text-[#E5E1D8] font-cinzel">
                        {isUnlocked ? doc.title : '??? [Undiscovered Document]'}
                      </h3>
                      <span className="text-xs text-[#7D7569]">{doc.dateOrSource}</span>
                    </div>

                    {isUnlocked ? (
                      <div className="space-y-3 mt-3">
                        <p className="text-sm text-[#E5E1D8] leading-relaxed font-serif-display">{doc.content}</p>
                        <p className="text-xs text-[#ff4e00] font-khmer leading-relaxed border-t border-[#2e251c] pt-2.5">
                          {doc.contentKhmer}
                        </p>
                        <p className="text-[11px] text-[#7D7569] italic mt-2">
                          Location: {doc.discoveredAt}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#7D7569] italic mt-2">
                        Explore the village, pagoda, and cemetery to locate this chronicle.
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 4: VILLAGE MAP */}
          {activeTab === 'MAP' && (
            <div className="max-w-2xl mx-auto space-y-4">
              <div className="p-6 sm:p-8 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] text-center space-y-4 shadow-2xl">
                <h3 className="text-base font-bold text-[#E5E1D8] font-cinzel">
                  Rural Village & Pagoda Layout
                </h3>
                <p className="text-xs text-[#A89F91] font-khmer">
                  ផែនទីតំបន់ភូមិ វាលស្រែ វត្តចាស់ និងឈាបនដ្ឋាន
                </p>

                {/* Conceptual ASCII/Visual Node Map matching GDD */}
                <div className="p-6 bg-[#080605] rounded-2xl border border-[#2e251c] font-mono text-xs text-[#E5E1D8] leading-loose">
                  <div className="text-[#ff4e00] font-bold">🌳 Dark Forest (ព្រៃ)</div>
                  <div className="text-[#7D7569]">│</div>
                  <div className="text-[#7D7569]">│</div>
                  <div className="flex justify-center items-center gap-8">
                    <span className="p-2 rounded-xl bg-[#14110d] border border-[#2e251c] text-[#E5E1D8]">
                      🪦 Cemetery (ឈាបនដ្ឋាន)
                    </span>
                    <span className="text-[#7D7569]">──────</span>
                    <span className="p-2 rounded-xl bg-[#24170e] border border-[#ff4e00]/50 text-[#ff4e00] font-bold">
                      🛕 Old Pagoda (វត្តចាស់)
                    </span>
                  </div>
                  <div className="text-[#7D7569]">│ &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; │</div>
                  <div className="flex justify-center items-center gap-8">
                    <span className="p-2 rounded-xl bg-[#14110d] border border-[#2e251c] text-[#A89F91]">
                      🌾 Rice Fields (វាលស្រែ)
                    </span>
                    <span className="text-[#7D7569]">──────</span>
                    <span className="p-2 rounded-xl bg-[#14110d] border border-[#2e251c] text-[#A89F91]">
                      🏚️ School Pavilion (សាលា)
                    </span>
                  </div>
                  <div className="text-[#7D7569]">│ &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; │</div>
                  <div className="flex justify-center items-center gap-8">
                    <span className="p-2 rounded-xl bg-[#14110d] border border-[#2e251c] text-[#A89F91]">
                      🏠 Village Huts (ភូមិ)
                    </span>
                    <span className="text-[#7D7569]">──────</span>
                    <span className="p-2 rounded-xl bg-[#14110d] border border-[#2e251c] text-[#A89F91]">
                      🏚️ Dara\'s House (ផ្ទះដារ៉ា)
                    </span>
                  </div>
                  <div className="text-[#7D7569]">│</div>
                  <div className="text-[#7D7569]">🛣️ Main Dirt Road (ផ្លូវលំ)</div>
                </div>

                <p className="text-xs text-[#A89F91] italic font-serif-display">
                  Note: The secret underground sanctum is accessed directly beneath the Great Golden Buddha inside the Old Pagoda.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
