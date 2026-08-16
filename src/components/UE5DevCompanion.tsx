import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Code2, Cpu, Map, Radio, Layers, CheckSquare, X, Flame, Shield } from 'lucide-react';

interface UE5DevCompanionProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UE5DevCompanion: React.FC<UE5DevCompanionProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState<'AI' | 'ROADMAP' | 'STRUCTURE' | 'BLUEPRINTS'>('AI');

  if (!isOpen) return null;

  return (
    <div id="ue5-companion-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-5xl max-h-[90vh] bg-[#0e0c0a] border border-[#2e251c] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2e251c] bg-[#14110d]/90">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#1f1a14] text-[#ff4e00] border border-[#ff4e00]/30 shadow-md">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#E5E1D8] font-cinzel">
                Unreal Engine 5 Dev Companion & Technical Blueprint
              </h2>
              <p className="text-xs text-[#ff8040] font-khmer">
                មគ្គុទ្ទេសក៍បច្ចេកទេស និងស្ថាបត្យកម្ម Unreal Engine 5 សម្រាប់ហ្គេមខ្មោចខ្មែរ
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

        {/* Section Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-[#2e251c] bg-[#0e0c0a]">
          {[
            { id: 'AI', label: 'Ghost AI Behavior Tree', icon: <Cpu className="w-4 h-4" /> },
            { id: 'ROADMAP', label: '12-Week Indie Roadmap', icon: <CheckSquare className="w-4 h-4" /> },
            { id: 'STRUCTURE', label: 'UE5 Project Content Tree', icon: <Layers className="w-4 h-4" /> },
            { id: 'BLUEPRINTS', label: 'Core Mechanics Blueprints', icon: <Code2 className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-xl transition border-b-2 ${
                activeSection === tab.id
                  ? 'border-[#ff4e00] text-[#ff4e00] bg-[#14110d]'
                  : 'border-transparent text-[#7D7569] hover:text-[#E5E1D8] hover:bg-[#14110d]/50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto bg-[#0e0c0a]/60 space-y-6">
          {/* SECTION 1: AI BEHAVIOR TREE */}
          {activeSection === 'AI' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] space-y-4 shadow-xl">
                <h3 className="text-base font-bold text-[#E5E1D8] font-cinzel">
                  Neang Srey AI Controller + Behavior Tree & Blackboard
                </h3>
                <p className="text-xs text-[#E5E1D8] leading-relaxed font-serif-display">
                  In Unreal Engine 5, create <code className="text-[#ff8040] bg-[#1f1a14] px-1.5 py-0.5 rounded">AIC_NeangSrey</code> attached to <code className="text-[#ff8040] bg-[#1f1a14] px-1.5 py-0.5 rounded">BT_GhostMind</code> and <code className="text-[#ff8040] bg-[#1f1a14] px-1.5 py-0.5 rounded">BB_GhostBlackboard</code> with AIPerception (Sight & Hearing):
                </p>

                {/* ASCII State Flow Diagram */}
                <div className="p-5 bg-[#080605] rounded-2xl border border-[#2e251c] font-mono text-xs text-[#E5E1D8] leading-loose shadow-inner">
                  <div>[ROOT: Sequence]</div>
                  <div>&nbsp; ├── [DECORATOR: IsPlayerHiding == FALSE]</div>
                  <div>&nbsp; │ &nbsp; &nbsp; ├── [SELECTOR: Combat / Chase]</div>
                  <div>&nbsp; │ &nbsp; &nbsp; │ &nbsp; &nbsp; ├── <span className="text-[#ff4e00] font-bold">ATTACK</span> (Distance &lt; 150cm) → Play Jumpscare Cutscene</div>
                  <div>&nbsp; │ &nbsp; &nbsp; │ &nbsp; &nbsp; ├── <span className="text-[#e59500] font-bold">CHASE</span> (Has Line of Sight) → MoveTo Player (Speed: 520 cm/s) + Play Tro Sau Audio</div>
                  <div>&nbsp; │ &nbsp; &nbsp; │ &nbsp; &nbsp; ├── <span className="text-[#ffaa00] font-bold">WATCH</span> (Distance 800-1500cm) → LookAt Player + Vanish on approach</div>
                  <div>&nbsp; │ &nbsp; &nbsp; │ &nbsp; &nbsp; └── <span className="text-[#ff7744] font-bold">INVESTIGATE</span> (Noise Heard) → MoveTo LastSoundLocation</div>
                  <div>&nbsp; └── [FALLBACK: <span className="text-[#A89F91] font-bold">PATROL</span>] → MoveTo Random Waypoint near Pagoda / Cemetery</div>
                </div>

                <div className="p-4 rounded-2xl bg-[#24170e] border border-[#ff4e00]/40 text-xs text-[#ff8040]">
                  💡 <strong>Pro-Tip for Cambodian Horror:</strong> The signature mechanic is the <code>WATCH</code> state: Neang Srey doesn't always sprint to kill; she appears silently between banana trees or monk doorways to guide the player toward lore clues.
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: ROADMAP */}
          {activeSection === 'ROADMAP' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { phase: 'Phase 1: Prototype (Week 1)', text: 'UE5 Level Editor, basic lighting, first-person character, single Cambodian wooden stilt house.' },
                { phase: 'Phase 2: Player & Mechanics (Week 2)', text: 'WASD walking, sprint, crouch, interact raycasting, flashlight battery drainage, basic inventory.' },
                { phase: 'Phase 3: Environment (Weeks 3–4)', text: 'Village layout, rice fields, Old Pagoda architecture, bell tower, dark forest cemetery stupas.' },
                { phase: 'Phase 4: Ghost AI (Weeks 5–6)', text: 'Neang Srey 3D character, Sbai cloth physics, AI Controller, Behavior Tree, hiding detection.' },
                { phase: 'Phase 5: Horror Atmosphere (Weeks 7–8)', text: 'Volumetric fog (Lumen), MetaSounds (Tro Sau, monk chants, crickets), spatial whispers, dynamic heartbeats.' },
                { phase: 'Phase 6: Story & Missions (Weeks 9–10)', text: 'Sreyneang 17s voicemail, Abbott\'s 1974 Chronicle, 3 Temple Bells puzzle, 3 Stupa offerings, Trinity Seal.' },
                { phase: 'Phase 7: Polish & 30-60m Demo (Weeks 11–12)', text: 'Bug fixes, performance profiling, sound balancing, localization (Khmer + English subtitles).' },
              ].map((item, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[#14110d]/90 border border-[#2e251c] space-y-2 shadow-lg">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#ff4e00]">
                    <CheckSquare className="w-4 h-4 text-[#ff4e00]" />
                    <span>{item.phase}</span>
                  </div>
                  <p className="text-xs text-[#E5E1D8] leading-relaxed font-serif-display">{item.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* SECTION 3: PROJECT STRUCTURE */}
          {activeSection === 'STRUCTURE' && (
            <div className="p-6 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] space-y-4 shadow-xl">
              <h3 className="text-base font-bold text-[#E5E1D8] font-cinzel">
                Recommended Unreal Engine 5 Content Folder Structure
              </h3>
              <pre className="p-5 bg-[#080605] rounded-2xl border border-[#2e251c] font-mono text-xs text-[#E5E1D8] overflow-x-auto leading-relaxed shadow-inner">
{`Content/
├── Blueprints/
│   ├── Player/ (BP_FirstPersonDara, BP_PlayerInventory)
│   ├── Ghost/ (BP_NeangSrey, AIC_Ghost, BT_GhostMind, BB_Ghost)
│   ├── Puzzles/ (BP_TempleBells, BP_GeneratorFuse, BP_SanctumSeal)
│   └── Interactions/ (BP_HidingWardrobe, BP_KhmerRadio, BP_Stupa)
├── Environment/
│   ├── Village/ (SM_StiltHouse, SM_WaterJar, SM_PalmTree)
│   ├── Pagoda/ (SM_TempleShrine, SM_BuddhaStatue, SM_BellTower)
│   └── Cemetery/ (SM_AncientStupa, SM_BanyanTree)
├── Audio/
│   ├── MetaSounds/ (MS_HorrorAmbience, MS_KhmerRadioTuner)
│   └── Dialogue/ (Sreyneang_Voicemail_17s.wav, NeangSrey_Whispers)
└── UI/ (WBP_HUD, WBP_InventoryJournal, WBP_RadioDial)`}
              </pre>
            </div>
          )}

          {/* SECTION 4: BLUEPRINTS */}
          {activeSection === 'BLUEPRINTS' && (
            <div className="space-y-4">
              <div className="p-6 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] space-y-3 shadow-xl">
                <h3 className="text-sm font-bold text-[#E5E1D8] flex items-center gap-2 font-cinzel">
                  <Flame className="w-4 h-4 text-[#ff4e00]" />
                  <span>Flashlight Battery & Visibility Blueprint Flow</span>
                </h3>
                <p className="text-xs text-[#E5E1D8] leading-relaxed font-serif-display">
                  In <code>BP_FirstPersonDara</code>: Every tick when <code>bIsFlashlightOn == true</code>, subtract <code>DeltaTime * DrainRate</code>. Connect <code>bIsFlashlightOn</code> to the Ghost AIPerception stimuli source (Sight radius expands by 1.6x when flashlight is active).
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#14110d]/90 border border-[#2e251c] space-y-3 shadow-xl">
                <h3 className="text-sm font-bold text-[#E5E1D8] flex items-center gap-2 font-cinzel">
                  <Shield className="w-4 h-4 text-[#ff4e00]" />
                  <span>Wardrobe Hiding & Stealth Blueprint Flow</span>
                </h3>
                <p className="text-xs text-[#E5E1D8] leading-relaxed font-serif-display">
                  When player overlaps <code>BP_HidingWardrobe</code> and presses [E]: Disable Character Movement, set <code>bIsHiding = true</code>, snap camera to wardrobe socket, and set Blackboard key <code>bIsPlayerHidden = true</code> to break ghost chase target.
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
