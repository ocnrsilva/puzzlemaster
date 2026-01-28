
import React from 'react';

interface VictoryModalProps {
  time: number;
  level: number;
  onNext: () => void;
  onRestart: () => void;
}

const VictoryModal: React.FC<VictoryModalProps> = ({ time, level, onNext, onRestart }) => {
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStars = (s: number, lvl: number) => {
    // Arbitrary difficulty thresholds
    const base = lvl * lvl * 3; 
    if (s < base) return 3;
    if (s < base * 2) return 2;
    return 1;
  };

  const stars = getStars(time, level + 2); // levels are 1-based, index is 0-based

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-indigo-500 rounded-full mb-6 shadow-lg shadow-indigo-500/50">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Incrível!</h2>
          <p className="text-slate-400">Você completou o Nível {level}</p>
        </div>

        <div className="flex justify-center gap-2 mb-6">
          {[...Array(3)].map((_, i) => (
            <svg
              key={i}
              className={`w-10 h-10 ${i < stars ? 'text-yellow-400' : 'text-slate-700'}`}
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          ))}
        </div>

        <div className="bg-slate-800/50 rounded-xl p-4 mb-8">
          <div className="text-sm text-slate-500 uppercase tracking-widest font-bold">Tempo Final</div>
          <div className="text-4xl font-mono font-black text-indigo-400">{formatTime(time)}</div>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={onNext}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            Próximo Nível
          </button>
          <button
            onClick={onRestart}
            className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-all active:scale-95"
          >
            Recomeçar Nível
          </button>
        </div>
      </div>
    </div>
  );
};

export default VictoryModal;
