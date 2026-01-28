
import { Piece } from '../types';

export const generatePieces = (size: number): Piece[] => {
  const count = size * size;
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    originalIndex: i,
    currentIndex: i,
    isCorrect: true,
  }));
};

export const shufflePieces = (pieces: Piece[]): Piece[] => {
  const shuffled = [...pieces];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  // Update current index and correctness
  return shuffled.map((p, idx) => ({
    ...p,
    currentIndex: idx,
    isCorrect: p.originalIndex === idx,
  }));
};

export const swapPieces = (pieces: Piece[], indexA: number, indexB: number): Piece[] => {
  const newPieces = [...pieces];
  const temp = newPieces[indexA];
  newPieces[indexA] = newPieces[indexB];
  newPieces[indexB] = temp;

  return newPieces.map((p, idx) => ({
    ...p,
    currentIndex: idx,
    isCorrect: p.originalIndex === idx,
  }));
};

export const checkWin = (pieces: Piece[]): boolean => {
  return pieces.every(p => p.isCorrect);
};
