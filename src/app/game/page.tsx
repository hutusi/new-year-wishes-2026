"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, Home as HomeIcon, RotateCcw, Play, Bomb, Flame, Wind, Coins, Wall as WallIcon, Crosshair, Sword } from "lucide-react";
import confetti from "canvas-confetti";
import Link from "next/link";

// Game Constants
const ROWS = 10;
const COLS = 15;
const VILLAGE_HEALTH = 10;
const INITIAL_LUCK = 250;

// 0 = Build Zone (Wall), 1 = Monster Path (Road)
const MAZE_LAYOUT = [
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
  [0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
];

// Path coordinates for monsters to follow
const PATH_COORDS: {x: number, y: number}[] = [];
const generatePath = () => {
  const path: {x: number, y: number}[] = [];
  // For this fixed layout, we manually or algorithmically find the path
  // Starting from (COLS-1, 0) to (0, 9)
  for (let y = 0; y < ROWS; y++) {
    if (y % 2 === 0) {
      if ((y / 2) % 2 === 0) { // Even pairs: right to left
        for (let x = COLS - 1; x >= 1; x--) path.push({x, y});
      } else { // Odd pairs: right to left (bottom case)
         for (let x = COLS - 1; x >= 0; x--) path.push({x, y});
      }
    } else {
      // Connectors
    }
  }
  // Simplified path follower for the zig-zag
  return path;
};

type Entity = {
  id: number;
  type: 'firecracker' | 'drum' | 'archer' | 'cannon' | 'catapult';
  x: number;
  y: number;
  lastShot?: number;
};

type Monster = {
  id: number;
  pathIndex: number; // Index in the path array
  health: number;
  maxHealth: number;
  speed: number;
  isBoss?: boolean;
};

const BUILDING_TYPES = {
  firecracker: { name: "鞭炮摊", cost: 40, range: 2.5, damage: 3, cooldown: 1000, icon: <Flame className="text-orange-500" /> },
  archer: { name: "弓箭手", cost: 60, range: 5, damage: 6, cooldown: 1200, icon: <Crosshair className="text-green-400" /> },
  cannon: { name: "大炮", cost: 120, range: 3.5, damage: 30, cooldown: 3000, icon: <Bomb className="text-red-500" /> },
  catapult: { name: "投石车", cost: 200, range: 4.5, damage: 60, cooldown: 5000, icon: <Sword className="text-stone-400" /> },
  drum: { name: "大鼓", cost: 100, range: 2, damage: 15, cooldown: 2000, icon: <Wind className="text-blue-400" /> },
};

// Flattened path for the specific MAZE_LAYOUT above
const ACTUAL_PATH = [
  {x:14,y:0},
  {x:14,y:1},{x:13,y:1},{x:12,y:1},{x:11,y:1},{x:10,y:1},{x:9,y:1},{x:8,y:1},{x:7,y:1},{x:6,y:1},{x:5,y:1},{x:4,y:1},{x:3,y:1},{x:2,y:1},{x:1,y:1},
  {x:1,y:2},
  {x:1,y:3},{x:2,y:3},{x:3,y:3},{x:4,y:3},{x:5,y:3},{x:6,y:3},{x:7,y:3},{x:8,y:3},{x:9,y:3},{x:10,y:3},{x:11,y:3},{x:12,y:3},{x:13,y:3},
  {x:13,y:4},
  {x:13,y:5},{x:12,y:5},{x:11,y:5},{x:10,y:5},{x:9,y:5},{x:8,y:5},{x:7,y:5},{x:6,y:5},{x:5,y:5},{x:4,y:5},{x:3,y:5},{x:2,y:5},{x:1,y:5},
  {x:1,y:6},
  {x:1,y:7},{x:2,y:7},{x:3,y:7},{x:4,y:7},{x:5,y:7},{x:6,y:7},{x:7,y:7},{x:8,y:7},{x:9,y:7},{x:10,y:7},{x:11,y:7},{x:12,y:7},{x:13,y:7},
  {x:13,y:8},
  {x:13,y:9},{x:12,y:9},{x:11,y:9},{x:10,y:9},{x:9,y:9},{x:8,y:9},{x:7,y:9},{x:6,y:9},{x:5,y:9},{x:4,y:9},{x:3,y:9},{x:2,y:9},{x:1,y:9},{x:0,y:9}
];

export default function NianMazeFixed() {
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

  const monsterIdRef = useRef(0);
  const buildingIdRef = useRef(0);
  const gameLoopRef = useRef<any>(null);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (gameStarted && !gameOver) {
      gameLoopRef.current = setInterval(() => tick(), 100);
    } else {
      clearInterval(gameLoopRef.current);
    }
    return () => clearInterval(gameLoopRef.current);
  }, [gameStarted, gameOver, monsters, buildings, health]);

  const tick = () => {
    const currentBuildings = [...buildings];
    const now = Date.now();

    // 1. Move Monsters along path
    const nextMonsters = monsters.map(m => {
      return { ...m, pathIndex: m.pathIndex + m.speed };
    });

    // 2. Towers Attack
    nextMonsters.forEach(m => {
      const pos = ACTUAL_PATH[Math.floor(m.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
      currentBuildings.forEach(b => {
        const dist = Math.sqrt(Math.pow(b.x - pos.x, 2) + Math.pow(b.y - pos.y, 2));
        const typeData = BUILDING_TYPES[b.type];
        if (dist <= typeData.range && (!b.lastShot || now - b.lastShot >= typeData.cooldown)) {
          m.health -= typeData.damage;
          b.lastShot = now;
        }
      });
    });

    // 3. Filter finished or dead
    const remainingMonsters = nextMonsters.filter(m => {
      if (m.pathIndex >= ACTUAL_PATH.length - 1) {
        setHealth(h => h - 1);
        return false;
      }
      if (m.health <= 0) {
        setLuck(l => l + (m.isBoss ? 200 : 25));
        setScore(s => s + (m.isBoss ? 2000 : 100));
        return false;
      }
      return true;
    });

    setMonsters(remainingMonsters);
    setBuildings(currentBuildings);
    if (health <= 0) setGameOver(true);
    if (remainingMonsters.length === 0 && !gameOver && gameStarted) spawnWave();
  };

  const spawnWave = () => {
    const newMonsters: Monster[] = [];
    const isBossWave = wave % 3 === 0;
    const count = 5 + wave;

    if (isBossWave) {
      newMonsters.push({
        id: monsterIdRef.current++,
        pathIndex: 0,
        health: 1000 + (wave * 300),
        maxHealth: 1000 + (wave * 300),
        speed: 0.1,
        isBoss: true
      });
    }

    for (let i = 0; i < count; i++) {
      newMonsters.push({
        id: monsterIdRef.current++,
        pathIndex: -i * 2, // Staggered entry
        health: 100 + (wave * 50),
        maxHealth: 100 + (wave * 50),
        speed: 0.2 + (wave * 0.01),
      });
    }
    setMonsters(newMonsters);
    setWave(w => w + 1);
  };

  const placeBuilding = (x: number, y: number) => {
    if (MAZE_LAYOUT[y][x] === 1) return; // Cannot build on road
    const typeData = BUILDING_TYPES[selectedType];
    if (luck >= typeData.cost) {
      if (buildings.some(b => b.x === x && b.y === y)) return;
      setBuildings([...buildings, {
        id: buildingIdRef.current++,
        type: selectedType,
        x, y,
        lastShot: 0
      }]);
      setLuck(l => l - typeData.cost);
    }
  };

  const manualClick = (mId: number, e: React.MouseEvent) => {
    setMonsters(prev => prev.map(m => m.id === mId ? { ...m, health: m.health - 20 } : m));
    confetti({
      particleCount: 15,
      spread: 40,
      origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight },
      colors: ['#FFD700', '#FF0000']
    });
  };

  const startGame = () => {
    setGameStarted(true); setGameOver(false); setLuck(INITIAL_LUCK);
    setHealth(VILLAGE_HEALTH); setWave(1); setMonsters([]); setBuildings([]); setScore(0);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans select-none overflow-hidden">
      {/* HUD */}
      <div className="p-4 bg-[#8B0000] border-b-2 border-festive-gold flex justify-between items-center z-30 shadow-2xl">
        <div className="flex gap-6 items-center">
          <div className="flex flex-col">
            <span className="text-[10px] text-festive-gold font-bold uppercase">Health</span>
            <div className="flex items-center gap-2 text-xl font-black text-red-500"><HomeIcon size={18}/> {health}</div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-festive-gold font-bold uppercase">Luck</span>
            <div className="flex items-center gap-2 text-xl font-black text-yellow-400"><Coins size={18}/> {luck}</div>
          </div>
          <div className="bg-black/20 px-3 py-1 rounded border border-festive-gold/30 text-festive-gold font-bold">WAVE {wave - 1}</div>
        </div>
        <div className="text-2xl font-mono tracking-tighter">SCORE: {score}</div>
        <Link href="/" className="px-4 py-1 border border-festive-gold/50 rounded-full text-xs hover:bg-white hover:text-black">EXIT</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row bg-[#1a0505]">
        {/* Maze Stage */}
        <div className="flex-1 relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-10 h-full">
            {MAZE_LAYOUT.map((row, y) => row.map((cell, x) => (
              <div 
                key={`${x}-${y}`}
                onClick={() => placeBuilding(x, y)}
                className={`border border-white/5 transition-all flex items-center justify-center
                  ${cell === 1 ? 'bg-orange-950/20' : 'bg-[#2a0505] hover:bg-festive-gold/10 cursor-crosshair'}`}
              >
                {/* Cell content */}
              </div>
            )))}
          </div>

          {/* Render Buildings */}
          {buildings.map(b => (
            <div 
              key={`b-${b.id}`}
              className="absolute p-1 z-20 pointer-events-none"
              style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
            >
              <div className="w-full h-full bg-festive-dark-red border-2 border-festive-gold rounded-lg shadow-xl flex items-center justify-center">
                {BUILDING_TYPES[b.type].icon}
              </div>
            </div>
          ))}

          {/* Render Monsters */}
          {monsters.map(m => {
            const index = Math.max(0, Math.floor(m.pathIndex));
            const pos = ACTUAL_PATH[index] || ACTUAL_PATH[ACTUAL_PATH.length-1];
            if (m.pathIndex < 0) return null; // Not entered yet
            
            return (
              <motion.div
                key={`m-${m.id}`}
                className="absolute z-30 cursor-pointer"
                style={{ 
                  left: `${(pos.x / COLS) * 100}%`, 
                  top: `${(pos.y / ROWS) * 100}%`, 
                  width: `${100/COLS}%`, 
                  height: `${100/ROWS}%` 
                }}
                onClick={(e) => manualClick(m.id, e as any)}
              >
                <div className={`w-full h-full flex flex-col items-center justify-center relative ${m.isBoss ? 'scale-150' : 'scale-110'}`}>
                  <div className="text-3xl md:text-4xl drop-shadow-lg">{m.isBoss ? '🐲' : '👹'}</div>
                  <div className="w-10 h-1 bg-black rounded-full overflow-hidden mt-1 border border-white/20">
                    <div className="h-full bg-red-600" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Goal Line */}
          <div className="absolute left-0 top-[90%] bottom-0 w-2 bg-festive-gold z-40 shadow-[0_0_20px_#FFD700]" />
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-64 bg-[#2a0505] p-4 border-l-2 border-festive-gold flex flex-col gap-3">
          <h2 className="text-festive-gold font-black text-center text-sm mb-2 underline tracking-widest">防御工坊</h2>
          
          {(Object.entries(BUILDING_TYPES) as [keyof typeof BUILDING_TYPES, any][]).map(([type, data]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                selectedType === type 
                ? 'border-white bg-festive-gold text-festive-dark-red shadow-lg' 
                : 'border-festive-gold/30 bg-black/40 hover:border-festive-gold'
              } ${luck < data.cost ? 'opacity-30 grayscale' : ''}`}
            >
              <div className="p-1.5 bg-black/20 rounded-lg">{data.icon}</div>
              <div className="flex-1 text-left">
                <div className="font-bold text-xs">{data.name}</div>
                <div className="text-[10px] font-bold opacity-80 flex items-center gap-1"><Coins size={10}/> {data.cost}</div>
              </div>
            </button>
          ))}

          <div className="mt-auto bg-black/40 p-3 rounded-xl border border-festive-gold/20 text-[10px] text-white/60 leading-relaxed">
            <p>1. 只能在<b>深色区域</b>（围墙）布置防御。<br/>
            2. 年兽会沿着<b>浅色路径</b>进攻。<br/>
            3. <b>手动点击</b>年兽可造成额外伤害！</p>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-festive-dark-red p-10 rounded-3xl border-4 border-festive-gold text-center space-y-6">
              <h1 className="text-5xl font-black text-festive-gold">年兽迷宫防御</h1>
              <p className="text-white/80 leading-relaxed text-sm">
                年兽大军将沿着固定路径入侵！在围墙上布置火力，亲手点击驱赶它们，守护村庄的黄金防线。
              </p>
              <button onClick={startGame} className="w-full py-4 bg-festive-gold text-black font-black rounded-full text-2xl shadow-2xl">
                守护村庄
              </button>
            </div>
          </motion.div>
        )}

        {gameOver && (
          <motion.div className="fixed inset-0 z-50 bg-[#8B0000]/95 flex flex-col items-center justify-center p-6 text-center">
            <h2 className="text-6xl font-black text-white mb-4 uppercase">Village Lost</h2>
            <div className="text-3xl text-festive-gold font-bold mb-10">Score: {score} | Wave: {wave-1}</div>
            <button onClick={startGame} className="px-16 py-4 bg-white text-red-600 font-black rounded-full text-2xl shadow-2xl">
              TRY AGAIN
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
