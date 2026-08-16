import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './three/GameEngine';
import { InteractiveObject } from './three/WorldBuilder';
import { ChapterId, EndingType, GameScreen, InventoryItem } from './types';
import { GAME_CHAPTERS, INITIAL_ITEMS } from './data/gameData';
import { HUD } from './components/HUD';
import { TitleScreen } from './components/TitleScreen';
import { InventoryJournal } from './components/InventoryJournal';
import { KhmerRadioModal } from './components/KhmerRadioModal';
import { BellPuzzleModal } from './components/BellPuzzleModal';
import { SanctumPuzzleModal } from './components/SanctumPuzzleModal';
import { HidingOverlay } from './components/HidingOverlay';
import { EndingCutscene } from './components/EndingCutscene';
import { PauseMenu } from './components/PauseMenu';
import { GameOverModal } from './components/GameOverModal';
import { horrorAudio } from './audio/HorrorAudioEngine';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameEngineRef = useRef<GameEngine | null>(null);

  // Game Lifecycle States
  const [screen, setScreen] = useState<GameScreen>('MENU');
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(0);
  const [chapters, setChapters] = useState(GAME_CHAPTERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_ITEMS);
  const [unlockedNotes, setUnlockedNotes] = useState<string[]>(['voicemail']);
  const [endingType, setEndingType] = useState<EndingType>('SAVE_SREYNEANG');

  // Flashlight & Stats
  const [batteryLevel, setBatteryLevel] = useState(88);
  const [isFlashlightOn, setIsFlashlightOn] = useState(true);
  const [tensionLevel, setTensionLevel] = useState(0);

  // Hiding & Interaction
  const [isHiding, setIsHiding] = useState(false);
  const [hidingSpotName, setHidingSpotName] = useState('Teak Wooden Wardrobe');
  const [interactionPrompt, setInteractionPrompt] = useState<string | null>(null);
  const [interactionPromptKhmer, setInteractionPromptKhmer] = useState<string | null>(null);

  // Modals
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [isRadioOpen, setIsRadioOpen] = useState(false);
  const [isBellPuzzleOpen, setIsBellPuzzleOpen] = useState(false);
  const [isSanctumPuzzleOpen, setIsSanctumPuzzleOpen] = useState(false);

  const currentChapter = chapters[currentChapterIndex] || chapters[0];

  // Initialize Game Engine when playing
  useEffect(() => {
    if (screen !== 'PLAYING' || !containerRef.current) return;

    if (!gameEngineRef.current) {
      gameEngineRef.current = new GameEngine(containerRef.current, {
        onBatteryChange: (b) => setBatteryLevel(b),
        onFlashlightToggle: (isOn) => setIsFlashlightOn(isOn),
        onInteractionPrompt: (prompt, promptKhmer) => {
          setInteractionPrompt(prompt);
          setInteractionPromptKhmer(promptKhmer);
        },
        onItemPickedUp: (item) => {
          setInventory((prev) => [...prev, item]);
        },
        onHidingStateChange: (hiding, spot) => {
          setIsHiding(hiding);
          if (spot) setHidingSpotName(spot);
        },
        onTriggerModal: (modalType, data) => {
          if (modalType === 'RADIO') setIsRadioOpen(true);
          if (modalType === 'NOTE') {
            const noteId = (data as { noteId?: string })?.noteId;
            if (noteId) {
              setUnlockedNotes((prev) => (prev.includes(noteId) ? prev : [...prev, noteId]));
            }
            setIsJournalOpen(true);
          }
          if (modalType === 'BELL_PUZZLE') setIsBellPuzzleOpen(true);
          if (modalType === 'SANCTUM_PUZZLE') setIsSanctumPuzzleOpen(true);
          if (modalType === 'PHONE') {
            setIsJournalOpen(true);
          }
        },
        onGameOver: () => {
          setScreen('GAMEOVER');
        },
        onChapterProgress: (chapterId, objectiveId) => {
          handleObjectiveCompleted(chapterId as ChapterId, objectiveId);
        },
        onHeartbeatPulse: (intensity) => {
          setTensionLevel(intensity);
        },
      });
    }

  }, [screen]);

  useEffect(() => {
    gameEngineRef.current?.setPaused(screen !== 'PLAYING');
  }, [screen]);

  useEffect(() => () => {
    gameEngineRef.current?.destroy();
    gameEngineRef.current = null;
  }, []);

  // Global Keyboard shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyJ' || e.code === 'Tab') {
        e.preventDefault();
        setIsJournalOpen((prev) => !prev);
      }
      if (e.code === 'KeyR' && screen === 'PLAYING') {
        setIsRadioOpen((prev) => !prev);
      }
      if (e.code === 'Escape' && screen === 'PLAYING') {
        setScreen('PAUSED');
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [screen]);

  const handleObjectiveCompleted = (chapterId: ChapterId, objectiveId: string) => {
    setChapters((prev) =>
      prev.map((chap) => {
        if (chap.id === chapterId) {
          if (chap.objectives.find((obj) => obj.id === objectiveId)?.completed) return chap;
          const updatedObjectives = chap.objectives.map((obj) =>
            obj.id === objectiveId ? { ...obj, completed: true } : obj
          );
          const allCompleted = updatedObjectives.every((o) => o.completed);
          if (allCompleted && chapterId < 5) {
            // Auto progress to next chapter!
            setTimeout(() => {
              setCurrentChapterIndex((c) => Math.min(4, c + 1));
              horrorAudio.playPuzzleSuccess();
            }, 800);
          }
          return { ...chap, objectives: updatedObjectives };
        }
        return chap;
      })
    );
  };

  const handleToggleFlashlight = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.toggleFlashlight();
    }
  };

  const handleRechargeBattery = () => {
    const batteryItemIdx = inventory.findIndex((i) => i.category === 'BATTERY');
    if (batteryItemIdx > -1) {
      if (gameEngineRef.current) {
        gameEngineRef.current.rechargeFlashlight(50);
      }
      // Remove one battery
      setInventory((prev) => {
        const next = [...prev];
        next.splice(batteryItemIdx, 1);
        return next;
      });
      horrorAudio.playItemPickup();
    }
  };

  const handleRestartGame = () => {
    if (gameEngineRef.current) {
      gameEngineRef.current.destroy();
      gameEngineRef.current = null;
    }
    setCurrentChapterIndex(0);
    setChapters(GAME_CHAPTERS);
    setInventory(INITIAL_ITEMS);
    setUnlockedNotes(['voicemail']);
    setScreen('PLAYING');
  };

  const handleSelectEnding = (ending: EndingType) => {
    setIsSanctumPuzzleOpen(false);
    setEndingType(ending);
    handleObjectiveCompleted(5, 'c5_destiny');
    setScreen('ENDING');
    horrorAudio.playTempleBell('HIGH');
  };

  const countBatteries = inventory.filter((i) => i.category === 'BATTERY').length;

  return (
    <div id="game-root" className="relative w-screen h-screen bg-[#050403] text-[#E5E1D8] overflow-hidden select-none">
      {/* 3D WebGL Canvas Container */}
      <div
        id="three-canvas-container"
        ref={containerRef}
        className="absolute inset-0 w-full h-full cursor-crosshair"
      />

      {/* Main HUD overlay during gameplay */}
      {screen === 'PLAYING' && (
        <HUD
          batteryLevel={batteryLevel}
          isFlashlightOn={isFlashlightOn}
          onToggleFlashlight={handleToggleFlashlight}
          onRechargeBattery={handleRechargeBattery}
          spareBatteriesCount={countBatteries}
          currentChapter={currentChapter}
          interactionPrompt={interactionPrompt}
          interactionPromptKhmer={interactionPromptKhmer}
          tensionLevel={tensionLevel}
          isHiding={isHiding}
          onOpenJournal={() => setIsJournalOpen(true)}
          onOpenRadio={() => setIsRadioOpen(true)}
          onPause={() => setScreen('PAUSED')}
        />
      )}

      {/* Hiding Stealth Overlay */}
      {isHiding && (
        <HidingOverlay
          isHiding={isHiding}
          spotName={hidingSpotName}
          onExitHiding={() => {
            if (gameEngineRef.current) {
              gameEngineRef.current.exitHiding();
            }
          }}
        />
      )}

      {/* Title & Start Menu */}
      {screen === 'MENU' && (
        <TitleScreen
          onStartGame={() => setScreen('PLAYING')}
          onOpenJournal={() => setIsJournalOpen(true)}
        />
      )}

      {/* Pause Menu */}
      {screen === 'PAUSED' && (
        <PauseMenu
          isOpen={screen === 'PAUSED'}
          onResume={() => setScreen('PLAYING')}
          onRestart={handleRestartGame}
          onOpenJournal={() => setIsJournalOpen(true)}
          currentChapterId={currentChapter.id}
        />
      )}

      {/* Game Over Screen */}
      {screen === 'GAMEOVER' && (
        <GameOverModal
          isOpen={screen === 'GAMEOVER'}
          onRetry={() => {
            if (gameEngineRef.current) {
              gameEngineRef.current.teleportTo(0, 1.7, 10);
              gameEngineRef.current.ghostController.relocateGhostNear(
                gameEngineRef.current.playerPosition,
                24
              );
            }
            setScreen('PLAYING');
          }}
        />
      )}

      {/* Branching Story Ending Cutscene */}
      {screen === 'ENDING' && (
        <EndingCutscene
          endingType={endingType}
          onRestart={handleRestartGame}
          onReturnToMenu={() => setScreen('MENU')}
        />
      )}

      {/* Modals */}
      <InventoryJournal
        isOpen={isJournalOpen}
        onClose={() => setIsJournalOpen(false)}
        inventory={inventory}
        unlockedNotes={unlockedNotes}
        currentChapterId={currentChapter.id}
      />

      <KhmerRadioModal
        isOpen={isRadioOpen}
        onClose={() => setIsRadioOpen(false)}
      />

      <BellPuzzleModal
        isOpen={isBellPuzzleOpen}
        onClose={() => setIsBellPuzzleOpen(false)}
        onPuzzleSolved={() => {
          setIsBellPuzzleOpen(false);
          handleObjectiveCompleted(3, 'c3_bells');
        }}
      />

      <SanctumPuzzleModal
        isOpen={isSanctumPuzzleOpen}
        onClose={() => setIsSanctumPuzzleOpen(false)}
        onSelectEnding={handleSelectEnding}
      />

    </div>
  );
}
