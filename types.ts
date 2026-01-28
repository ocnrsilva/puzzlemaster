
export interface Piece {
  id: number;
  originalIndex: number;
  currentIndex: number;
  isCorrect: boolean;
}

export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  WON = 'WON'
}

export interface LevelConfig {
  id: number;
  size: number; // e.g. 3 for 3x3
}

export interface BestTime {
  level: number;
  time: number;
}
