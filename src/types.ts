export type ChapterId = 1 | 2 | 3 | 4 | 5;

export type GhostState = 'IDLE' | 'PATROL' | 'WATCH' | 'INVESTIGATE' | 'CHASE' | 'ATTACK' | 'DISPERSED';

export type GameScreen = 'MENU' | 'INTRO' | 'PLAYING' | 'PAUSED' | 'GAMEOVER' | 'VICTORY' | 'ENDING';

export type EndingType = 'ESCAPE' | 'SAVE_SREYNEANG' | 'TRAPPED_SPIRIT';

export interface InventoryItem {
  id: string;
  name: string;
  nameKhmer: string;
  description: string;
  category: 'KEY' | 'PUZZLE' | 'OFFERING' | 'BATTERY' | 'DOCUMENT' | 'TOOL';
  icon: string;
  usable?: boolean;
}

export interface NoteDocument {
  id: string;
  title: string;
  titleKhmer: string;
  dateOrSource: string;
  content: string;
  contentKhmer: string;
  discoveredAt: string;
  photoUrl?: string;
}

export interface ChapterInfo {
  id: ChapterId;
  title: string;
  titleKhmer: string;
  subtitle: string;
  objectives: {
    id: string;
    text: string;
    textKhmer: string;
    completed: boolean;
  }[];
}

export interface HidingSpot {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  type: 'WARDROBE' | 'BED' | 'ALCOVE';
}

export interface RadioStation {
  frequency: number; // e.g. 680, 920, 1340
  name: string;
  content: string;
  contentKhmer: string;
  type: 'NORMAL_BROADCAST' | 'GHOST_EVP' | 'STATIC' | 'BUDDHIST_CHANT';
}
