"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, Home as HomeIcon, RotateCcw, Play, Bomb, Flame, Wind, Coins, Wall, MousePointer2 } from "lucide-react";
import confetti from "canvas-confetti";
import Link from "next/link";

// Game Constants
const ROWS = 8;
const COLS = 12;
const VILLAGE_HEALTH = 10;
const INITIAL_LUCK = 150;

type Monster = {
  id: number;
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  speed: number;
  targetX: number;
};

type Entity = {
  id: number;
  type: 'firecracker' | 'drum' | 'lantern' | 'wall';
  x: number;
  y: number;
  health?: number;
  maxHealth?: number;
};

const BUILDING_TYPES = {
  firecracker: { name: "鞭炮摊", cost: 30, range: 2, damage: 1, cooldown: 800, icon: <Flame className="text-orange-500" /> },
  drum: { name: "大鼓", cost: 60, range: 1.5, damage: 4, cooldown: 2000, icon: <Wind className="text-blue-400" /> },
  lantern: { name: "明灯", cost: 40, range: 3, damage: 0.5, cooldown: 1000, icon: <Zap className="text-yellow-400" /> },
  wall: { name: "红墙", cost: 15, health: 20, icon: <div className="w-full h-full bg-festive-dark-red border border-festive-gold rounded-sm" />, isWall: true },
};

export default function NianMazeDefense() {
  const [mounted, setMounted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [luck, setLuck] = useState(INITIAL_LUCK);
  const [health, setHealth] = useState(VILLAGE_HEALTH);
  const [wave, setWave] = useState(1);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [buildings, setBuildings] = useState<Entity[]>([]);
  const [selectedType, setSelectedType] = useState<keyof typeof BUILDING_TYPES>('firecracker');
  const [score, setScore] = useState(0);

  const gameLoopRef = useRef<any>(null);
  const monsterIdRef = useRef(0);
  const buildingIdRef = useRef(0);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      gameLoopRef.current = setInterval(() => updateGame(), 100);
    } else {
      clearInterval(gameLoopRef.current);
    }
    return () => clearInterval(gameLoopRef.current);
  }, [gameStarted, gameOver, monsters, buildings]);

  const updateGame = () => {
    // 1. Move & Interact Monsters
    const newMonsters = monsters.map(m => {
      let nextX = m.x - m.speed;
      
      // Check for wall collision
      const gridX = Math.floor(m.x);
      const gridY = Math.floor(m.y);
      const wall = buildings.find(b => b.type === 'wall' && b.x === Math.floor(nextX) && b.y === gridY);

      if (wall) {
        // Attack the wall
        return { ...m, isAttacking: true };
      }

      return { ...m, x: nextX, isAttacking: false };
    });

    // 2. Resolve Combat
    const now = Date.now();
    const currentBuildings = [...buildings];
    
    // Monsters attack walls
    newMonsters.forEach(m => {
      if ((m as any).isAttacking) {
        const wallIndex = currentBuildings.findIndex(b => b.type === 'wall' && b.x === Math.floor(m.x - 0.1) && b.y === Math.floor(m.y));
        if (wallIndex > -1) {
          const wall = currentBuildings[wallIndex];
          if (wall.health) wall.health -= 0.5;
          if (wall.health && wall.health <= 0) currentBuildings.splice(wallIndex, 1);
        }
      }
    });

    // Towers attack monsters
    newMonsters.forEach(m => {
      currentBuildings.forEach(b => {
        if (b.type === 'wall') return;
        const typeData = BUILDING_TYPES[b.type as keyof typeof BUILDING_TYPES] as any;
        const dist = Math.sqrt(Math.pow(b.x - m.x, 2) + Math.pow(b.y - m.y, 2));
        
        // Using a persistent cooldown ref logic simplified for this block
        if (dist <= typeData.range && Math.random() > 0.9) { 
          m.health -= typeData.damage;
        }
      });
    });

    // 3. Cleanup & State Update
    const filteredMonsters = newMonsters.filter(m => {
      if (m.x <= 0) {
        setHealth(h => h - 1);
        return false;
      }
      if (m.health <= 0) {
        setLuck(l => l + 20);
        setScore(s => s + 100);
        return false;
      }
      return true;
    });

    if (health <= 0) setGameOver(true);
    setMonsters(filteredMonsters);
    setBuildings(currentBuildings);

    if (filteredMonsters.length === 0 && !gameOver) spawnWave();
  };

  const spawnWave = () => {
    const newMonsters: Monster[] = [];
    for (let i = 0; i < wave * 2 + 3; i++) {
      newMonsters.push({
        id: monsterIdRef.current++,
        x: COLS + i,
        y: Math.floor(Math.random() * ROWS),
        health: 10 + wave * 5,
        maxHealth: 10 + wave * 5,
        speed: 0.08 + (wave * 0.01),
        targetX: 0
      });
    }
    setMonsters(newMonsters);
    setWave(w => w + 1);
  };

  const placeBuilding = (x: number, y: number) => {
    const typeData = BUILDING_TYPES[selectedType] as any;
    if (luck >= typeData.cost) {
      if (buildings.some(b => b.x === x && b.y === y)) return;
      const newBuilding: Entity = {
        id: buildingIdRef.current++,
        type: selectedType,
        x, y,
        health: typeData.health,
        maxHealth: typeData.health
      };
      setBuildings([...buildings, newBuilding]);
      setLuck(l => l - typeData.cost);
    }
  };

  const manualClickDamage = (mId: number, e: React.MouseEvent) => {
    setMonsters(prev => prev.map(m => m.id === mId ? { ...m, health: m.health - 5 } : m));
    confetti({
      particleCount: 15,
      spread: 40,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      colors: ['#FF0000', '#FFD700']
    });
  };

  const startGame = () => {
    setGameStarted(true); setGameOver(false); setLuck(INITIAL_LUCK);
    setHealth(VILLAGE_HEALTH); setWave(1); setMonsters([]); setBuildings([]); setScore(0);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0f0202] text-white flex flex-col font-sans select-none overflow-hidden">
      {/* HUD */}
      <div className="p-3 bg-festive-dark-red/90 border-b border-festive-gold/30 flex justify-between items-center z-30">
        <div className="flex gap-4 items-center scale-90 md:scale-100">
          <div className="flex items-center gap-1.5 text-red-500 font-bold"><HomeIcon size={18}/>{health}</div>
          <div className="flex items-center gap-1.5 text-yellow-400 font-bold"><Coins size={18}/>{luck}</div>
          <div className="text-festive-gold text-sm font-bold">WAVE: {wave - 1}</div>
        </div>
        <div className="text-lg font-mono tracking-tighter">SCORE: {score}</div>
        <Link href="/" className="px-3 py-1 border border-festive-gold/40 rounded-full text-[10px] uppercase">Quit</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Play Area */}
        <div className="flex-1 relative bg-black overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-2 bg-festive-gold z-20 shadow-[5px_0_15px_rgba(255,215,0,0.3)]" />
          
          {/* The Grid */}
          <div className="grid grid-cols-12 grid-rows-8 h-full w-full">
            {[...Array(ROWS * COLS)].map((_, i) => {
              const x = i % COLS;
              const y = Math.floor(i / COLS);
              return (
                <div 
                  key={i} 
                  className="border border-white/5 hover:bg-white/10 transition-colors z-10"
                  onClick={() => placeBuilding(x, y)}
                />
              );
            })}
          </div>

          {/* Buildings */}
          {buildings.map(b => (
            <div 
              key={`b-${b.id}`}
              className="absolute flex items-center justify-center pointer-events-none"
              style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
            >
              <div className={`w-[80%] h-[80%] rounded shadow-lg flex items-center justify-center ${b.type === 'wall' ? '' : 'bg-festive-dark-red border border-festive-gold'}`}>
                {BUILDING_TYPES[b.type].icon}
                {b.health !== undefined && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: `${(b.health / (b.maxHealth || 1)) * 100}%` }} />
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Monsters */}
          {monsters.map(m => (
            <motion.div
              key={`m-${m.id}`}
              className="absolute z-20 cursor-pointer"
              style={{ left: `${(m.x / COLS) * 100}%`, top: `${(m.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
              onClick={(e) => manualClickDamage(m.id, e as any)}
            >
              <div className="w-full h-full flex flex-col items-center justify-center relative">
                <div className="text-3xl md:text-4xl drop-shadow-xl">👹</div>
                <div className="w-10 h-1 bg-gray-900 border border-black rounded-full overflow-hidden mt-1">
                  <div className="h-full bg-red-600 transition-all duration-200" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                </div>
                {(m as any).isAttacking && (
                  <motion.div 
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.5 }}
                    className="absolute text-orange-500 font-black text-xl"
                  >⚡</motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-56 bg-[#1a0505] p-4 border-l border-festive-gold/20 flex flex-row md:flex-col gap-3 overflow-x-auto">
          <div className="hidden md:block text-festive-gold font-black text-center text-sm mb-2 uppercase tracking-tighter">Defense Workshop</div>
          
          {(Object.entries(BUILDING_TYPES) as [keyof typeof BUILDING_TYPES, any][]).map(([type, data]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`min-w-[100px] md:min-w-0 p-2 rounded-xl border-2 transition-all flex flex-col md:flex-row items-center gap-2 ${
                selectedType === type 
                ? 'border-white bg-festive-gold text-festive-dark-red' 
                : 'border-festive-gold/20 bg-black/40 hover:border-festive-gold/50'
              } ${luck < data.cost ? 'opacity-40 grayscale' : ''}`}
            >
              <div className="p-1.5 bg-black/20 rounded-lg">{data.icon}</div>
              <div className="flex-1 text-center md:text-left">
                <div className="font-bold text-[10px] md:text-xs leading-none">{data.name}</div>
                <div className="text-[10px] flex items-center justify-center md:justify-start gap-1 mt-1 opacity-80"><Coins size={10}/> {data.cost}</div>
              </div>
            </button>
          ))}

          {gameOver && (
            <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-6 text-center">
              <h2 className="text-6xl font-black text-red-600 mb-2">FAIL!</h2>
              <p className="text-festive-gold text-xl mb-8">Nian has invaded the village!</p>
              <button onClick={startGame} className="px-12 py-4 bg-festive-gold text-black font-black rounded-full text-2xl">RETRY</button>
            </div>
          )}
        </div>
      </div>

      {/* Start Modal */}
      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-festive-dark-red p-10 rounded-3xl border-4 border-festive-gold text-center space-y-6">
              <h1 className="text-5xl font-black text-festive-gold">年兽迷宫防御</h1>
              <p className="text-white/80 leading-relaxed text-sm">
                <b>规则:</b><br/>
                1. 放置<b>红墙</b>来阻挡年兽或规划路径。<br/>
                2. 布置鞭炮和明灯进行攻击。<br/>
                3. <b>点击年兽</b>可以直接造成伤害！<br/>
                不要让它们突破最左侧的黄金防线！
              </p>
              <button onClick={startGame} className="w-full py-4 bg-festive-gold text-black font-black rounded-full text-2xl shadow-2xl">
                开始守卫
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
