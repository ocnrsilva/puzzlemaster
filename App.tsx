
import React, { useState, useEffect, useCallback } from 'react';
import { GameStatus, Piece, LevelConfig } from './types';
import { LEVELS, ART_STYLES, DEFAULT_IMAGE, LOCAL_STORAGE_BEST_TIMES } from './constants';
import { generatePieces, shufflePieces, swapPieces, checkWin } from './utils/puzzleLogic';
import Timer from './components/Timer';
import VictoryModal from './components/VictoryModal';

const App: React.FC = () => {
  const [levelIndex, setLevelIndex] = useState(0);
  const [image, setImage] = useState(DEFAULT_IMAGE);
  const [status, setStatus] = useState<GameStatus>(GameStatus.IDLE);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [bestTimes, setBestTimes] = useState<Record<number, number>>({});
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [isResetting, setIsResetting] = useState(false);
  
  // Estado para os estilos selecionados (IDs)
  const [selectedStyles, setSelectedStyles] = useState<string[]>(['cartoon', 'colorful']);

  const currentLevel = LEVELS[levelIndex];

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_BEST_TIMES);
    if (saved) {
      setBestTimes(JSON.parse(saved));
    }
    initLevel();
  }, [levelIndex]);

  const initLevel = useCallback(() => {
    const initialPieces = generatePieces(currentLevel.size);
    setPieces(initialPieces);
    setStatus(GameStatus.IDLE);
    setCurrentTime(0);
    setIsResetting(true);
    setTimeout(() => setIsResetting(false), 50);
  }, [currentLevel]);

  const startLevel = () => {
    setPieces(shufflePieces(pieces));
    setStatus(GameStatus.PLAYING);
    setCurrentTime(0);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImage(event.target.result as string);
          initLevel();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleStyle = (id: string) => {
    setSelectedStyles(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleRandomImage = () => {
    const baseTags = ['art', 'vibrant'];
    const chosenTags = selectedStyles.length > 0 ? selectedStyles : ['painting'];
    const tags = [...new Set([...baseTags, ...chosenTags])].join(',');
    const seed = Math.floor(Math.random() * 9999);
    
    setImage(`https://loremflickr.com/800/800/${tags}?lock=${seed}`);
    initLevel();
  };

  const onDragStart = (idx: number) => {
    if (status !== GameStatus.PLAYING) return;
    setDraggingIndex(idx);
  };

  const onDragOver = (e: React.DragEvent) => e.preventDefault();

  const onDrop = (targetIdx: number) => {
    if (draggingIndex === null || status !== GameStatus.PLAYING) return;
    const newPieces = swapPieces(pieces, draggingIndex, targetIdx);
    setPieces(newPieces);
    setDraggingIndex(null);
    if (checkWin(newPieces)) {
      setStatus(GameStatus.WON);
      updateBestTime(currentTime);
    }
  };

  const updateBestTime = (time: number) => {
    const levelId = currentLevel.id;
    const currentBest = bestTimes[levelId];
    if (!currentBest || time < currentBest) {
      const updated = { ...bestTimes, [levelId]: time };
      setBestTimes(updated);
      localStorage.setItem(LOCAL_STORAGE_BEST_TIMES, JSON.stringify(updated));
    }
  };

  const formatTime = (s: number) => {
    if (!s) return "--:--";
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = ((levelIndex + 1) / LEVELS.length) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 md:py-10 min-h-screen flex flex-col">
      <div className="w-full bg-slate-800 h-1.5 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <header className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8 bg-slate-900/60 p-6 rounded-3xl border border-white/10 backdrop-blur-xl sticky top-4 z-50">
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <h1 className="text-2xl font-black tracking-tighter bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
            PUZZLE MASTER ART
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="bg-indigo-600 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest text-white">Nível {currentLevel.id}</span>
            <span className="text-white font-bold text-sm uppercase">{currentLevel.label}</span>
            <span className="text-slate-500 font-mono text-sm px-2 bg-slate-800 rounded">{currentLevel.size}x{currentLevel.size}</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Timer isActive={status === GameStatus.PLAYING} reset={isResetting} onTick={setCurrentTime} />
          <button 
            onClick={initLevel}
            className="p-3 bg-slate-800 hover:bg-slate-700 rounded-2xl transition-all border border-white/5 active:scale-90"
            title="Recomeçar Nível"
          >
            <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center py-4">
        {status === GameStatus.IDLE ? (
          <div className="relative group overflow-hidden rounded-[2rem] shadow-2xl border-4 border-white/10 max-w-[500px] w-full aspect-square flex items-center justify-center bg-slate-900/90">
            <img src={image} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-1000" />
            <div className="relative z-10 flex flex-col items-center gap-6 p-8 bg-black/40 backdrop-blur-xl rounded-3xl border border-white/10 mx-4">
              <div className="text-center">
                <p className="text-[10px] text-yellow-400 font-black uppercase tracking-[0.2em] mb-1">Recorde do Nível</p>
                <p className="text-4xl font-mono font-black text-white">{formatTime(bestTimes[currentLevel.id])}</p>
              </div>
              <button 
                onClick={startLevel}
                className="group relative px-10 py-5 bg-gradient-to-br from-indigo-600 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95"
              >
                EMBARALHAR E JOGAR
              </button>
            </div>
          </div>
        ) : (
          <div 
            className="grid gap-0.5 bg-black p-1.5 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border-4 border-white/10 w-full max-w-[580px] aspect-square"
            style={{ 
              gridTemplateColumns: `repeat(${currentLevel.size}, 1fr)`,
              gridTemplateRows: `repeat(${currentLevel.size}, 1fr)`
            }}
          >
            {pieces.map((piece, idx) => {
              const row = Math.floor(piece.originalIndex / currentLevel.size);
              const col = piece.originalIndex % currentLevel.size;
              const xPos = (col / (currentLevel.size - 1)) * 100;
              const yPos = (row / (currentLevel.size - 1)) * 100;

              return (
                <div
                  key={piece.id}
                  draggable={status === GameStatus.PLAYING}
                  onDragStart={() => onDragStart(idx)}
                  onDragOver={onDragOver}
                  onDrop={() => onDrop(idx)}
                  className={`
                    puzzle-piece relative rounded-[2px] overflow-hidden bg-slate-800 border-[0.5px] border-black/30
                    ${draggingIndex === idx ? 'dragging' : ''}
                    ${piece.isCorrect && status === GameStatus.PLAYING ? 'correct-spot' : ''}
                  `}
                  style={{
                    backgroundImage: `url(${image})`,
                    backgroundSize: `${currentLevel.size * 100}% ${currentLevel.size * 100}%`,
                    backgroundPosition: `${xPos}% ${yPos}%`,
                  }}
                />
              );
            })}
          </div>
        )}
      </main>

      <footer className="mt-12 flex flex-col gap-10 pb-20">
        <section className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3 text-white font-black text-xs uppercase tracking-widest bg-slate-800/50 px-4 py-2 rounded-full border border-white/5">
            Dificuldade
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 w-full">
            {LEVELS.map((lvl, i) => (
              <button
                key={lvl.id}
                onClick={() => setLevelIndex(i)}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all active:scale-95 group ${
                  levelIndex === i 
                  ? 'bg-gradient-to-br from-indigo-600 to-purple-700 border-indigo-400 text-white shadow-xl shadow-indigo-500/30' 
                  : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                }`}
              >
                <span className={`text-[10px] font-black uppercase mb-1 ${levelIndex === i ? 'text-indigo-200' : 'text-slate-600'}`}>Lvl {lvl.id}</span>
                <span className="text-lg font-black tracking-tighter">{lvl.size}x{lvl.size}</span>
                <span className="text-[9px] font-bold opacity-60 group-hover:opacity-100 transition-opacity">{lvl.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="flex flex-col items-center gap-6 border-t border-white/10 pt-10">
          <div className="flex items-center gap-3 text-white font-black text-xs uppercase tracking-widest bg-slate-800/50 px-4 py-2 rounded-full border border-white/5">
            Personalizar Arte
          </div>
          
          <div className="w-full max-w-2xl bg-slate-900/40 p-6 rounded-3xl border border-white/5 backdrop-blur-sm mb-4">
             <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4 text-center">Filtros de Estilo (Selecione vários):</p>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
               {ART_STYLES.map(style => (
                 <label 
                   key={style.id}
                   className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all select-none active:scale-95 ${
                     selectedStyles.includes(style.id) 
                     ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300' 
                     : 'bg-slate-800/50 border-white/5 text-slate-500 hover:border-white/10'
                   }`}
                 >
                   <input 
                     type="checkbox" 
                     className="hidden" 
                     checked={selectedStyles.includes(style.id)}
                     onChange={() => toggleStyle(style.id)}
                   />
                   <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selectedStyles.includes(style.id) ? 'bg-indigo-500 border-indigo-400' : 'border-slate-600'}`}>
                     {selectedStyles.includes(style.id) && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                   </div>
                   <span className="text-xs font-bold leading-none">{style.label}</span>
                 </label>
               ))}
             </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <label className="flex items-center gap-3 cursor-pointer bg-slate-900 hover:bg-slate-800 text-slate-300 px-8 py-4 rounded-3xl font-black text-sm transition-all border border-white/5 active:scale-95 shadow-lg">
              <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              MEU ARQUIVO
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>
            <button 
              onClick={handleRandomImage}
              className="flex items-center gap-3 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white px-8 py-4 rounded-3xl font-black text-sm transition-all shadow-xl active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
              GERAR COM FILTROS
            </button>
          </div>
        </section>
      </footer>

      {status === GameStatus.WON && (
        <VictoryModal 
          time={currentTime} 
          level={currentLevel.id} 
          onNext={() => setLevelIndex(prev => Math.min(prev + 1, LEVELS.length - 1))} 
          onRestart={initLevel} 
        />
      )}
    </div>
  );
};

export default App;
