"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Zap, Home as HomeIcon, RotateCcw, Play, Bomb, Flame, Wind, Coins, Crosshair, Sword, ArrowUp, X } from "lucide-react";
import confetti from "canvas-confetti";
import Link from "next/link";

// Game Constants
const ROWS = 10;
const COLS = 15;
const VILLAGE_HEALTH = 10;
const INITIAL_LUCK = 350;
const MAX_LEVEL = 5;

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

type BuildingType = 'firecracker' | 'drum' | 'archer' | 'cannon';

type Entity = {
  id: number;
  type: BuildingType;
  x: number;
  y: number;
  level: number;
  lastShot: number;
};

type Monster = {
  id: number;
  pathIndex: number;
  health: number;
  maxHealth: number;
  speed: number;
  isBoss?: boolean;
};

type Projectile = {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  type: BuildingType;
};

const BUILDING_STATS = {
  firecracker: { name: "鞭炮摊", cost: 40, range: 2.5, damage: 12, cooldown: 800, upgradeCost: 40, icon: <Flame className="text-orange-500" /> },
  archer: { name: "弓箭手", cost: 60, range: 7, damage: 18, cooldown: 1000, upgradeCost: 60, icon: <Crosshair className="text-green-400" /> },
  cannon: { name: "大炮", cost: 180, range: 3.5, damage: 70, cooldown: 3500, upgradeCost: 150, aoe: 1.5, icon: <Bomb className="text-red-500" /> },
  drum: { name: "大鼓", cost: 120, range: 2.2, damage: 35, cooldown: 2500, upgradeCost: 100, aoe: 1.0, icon: <Wind className="text-blue-400" /> },
};

const ArcherTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1">
    <rect x="35" y="40" width="30" height="50" fill="#5d4037" rx="2" />
    <path d="M30,40 L50,10 L70,40 Z" fill="#8d6e63" stroke="#FFD700" strokeWidth={level} />
    <text x="50" y="70" textAnchor="middle" fill="white" fontSize="24">🏹</text>
  </svg>
);

const CannonTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1">
    <circle cx="50" cy="65" r="30" fill="#37474f" stroke="#FFD700" strokeWidth={level} />
    <rect x="40" y="20" width="20" height="40" fill="#000" rx="2" />
    <text x="50" y="75" textAnchor="middle" fill="white" fontSize="24">💣</text>
  </svg>
);

export default function NianMazeFixedBuild() {
  const [mounted, setMounted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [luck, setLuck] = useState(INITIAL_LUCK);
  const [health, setHealth] = useState(VILLAGE_HEALTH);
  const [wave, setWave] = useState(1);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [buildings, setBuildings] = useState<Entity[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [selectedType, setSelectedType] = useState<BuildingType>('firecracker');
  const [score, setScore] = useState(0);
  const [selectedBuilding, setSelectedBuilding] = useState<Entity | null>(null);

  const monsterIdRef = useRef(0);
  const buildingIdRef = useRef(0);
  const projectileIdRef = useRef(0);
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
    const now = Date.now();
    const nextMonsters = monsters.map(m => ({ ...m, pathIndex: m.pathIndex + m.speed }));
    const newProjectiles: Projectile[] = [];

    buildings.forEach(b => {
      const stats = BUILDING_STATS[b.type] as any;
      const levelBonus = 1 + (b.level - 1) * 0.6;
      const currentRange = stats.range + (b.level * 0.2);
      const currentCooldown = stats.cooldown / (1 + (b.level - 1) * 0.2);

      if (now - b.lastShot >= currentCooldown) {
        const target = nextMonsters.find(m => {
          if (m.pathIndex < 0) return false;
          const pos = ACTUAL_PATH[Math.floor(m.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
          const dist = Math.sqrt(Math.pow(b.x - pos.x, 2) + Math.pow(b.y - pos.y, 2));
          return dist <= currentRange;
        });

        if (target) {
          const tPos = ACTUAL_PATH[Math.floor(target.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
          const damage = stats.damage * levelBonus;

          if (stats.aoe) {
            nextMonsters.forEach(m => {
              const mPos = ACTUAL_PATH[Math.floor(m.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
              const distToTarget = Math.sqrt(Math.pow(tPos.x - mPos.x, 2) + Math.pow(tPos.y - mPos.y, 2));
              if (distToTarget <= stats.aoe) m.health -= damage;
            });
          } else {
            target.health -= damage;
          }

          b.lastShot = now;
          newProjectiles.push({ id: projectileIdRef.current++, x: b.x, y: b.y, targetX: tPos.x, targetY: tPos.y, type: b.type });
        }
      }
    });

    setProjectiles(prev => [...prev, ...newProjectiles].slice(-30));
    setTimeout(() => setProjectiles([]), 150);

    const remaining = nextMonsters.filter(m => {
      if (m.pathIndex >= ACTUAL_PATH.length - 1) {
        setHealth(h => {
          const nextH = h - 1;
          if (nextH <= 0) setGameOver(true);
          return nextH;
        });
        return false;
      }
      if (m.health <= 0) {
        setLuck(l => l + (m.isBoss ? 500 : 45));
        setScore(s => s + (m.isBoss ? 10000 : 250));
        return false;
      }
      return true;
    });

    setMonsters(remaining);
    if (remaining.length === 0 && !gameOver && gameStarted) spawnWave();
  };

  const spawnWave = () => {
    const newMonsters: Monster[] = [];
    const isBossWave = wave % 3 === 0;
    if (isBossWave) {
      newMonsters.push({
        id: monsterIdRef.current++, pathIndex: 0, 
        health: 2000 + (wave * 1000), maxHealth: 2000 + (wave * 1000), 
        speed: 0.07, isBoss: true
      });
    }
    for (let i = 0; i < 6 + wave; i++) {
      newMonsters.push({
        id: monsterIdRef.current++, pathIndex: -i * 3,
        health: 200 + (wave * 120), maxHealth: 200 + (wave * 120),
        speed: 0.18 + (wave * 0.01)
      });
    }
    setMonsters(newMonsters);
    setWave(w => w + 1);
  };

  const handleCellClick = (x: number, y: number) => {
    // 1. Check if clicking an existing building to select it
    const existing = buildings.find(b => b.x === x && b.y === y);
    if (existing) {
      setSelectedBuilding(existing);
      return;
    }

    // 2. Check if clicking on the road
    if (MAZE_LAYOUT[y][x] === 1) {
      return;
    }

    // 3. Place new building
    const stats = BUILDING_STATS[selectedType];
    if (luck >= stats.cost) {
      const newBuilding: Entity = { 
        id: buildingIdRef.current++, 
        type: selectedType, 
        x, y, 
        level: 1, 
        lastShot: 0 
      };
      setBuildings([...buildings, newBuilding]);
      setLuck(l => l - stats.cost);
      setSelectedBuilding(newBuilding);
    }
  };

  const upgradeBuilding = () => {
    if (!selectedBuilding || selectedBuilding.level >= MAX_LEVEL) return;
    const stats = BUILDING_STATS[selectedBuilding.type];
    const cost = stats.upgradeCost * selectedBuilding.level;
    if (luck >= cost) {
      setBuildings(buildings.map(b => b.id === selectedBuilding.id ? { ...b, level: b.level + 1 } : b));
      setLuck(l => l - cost);
      setSelectedBuilding(prev => prev ? { ...prev, level: prev.level + 1 } : null);
      confetti({ particleCount: 40, spread: 70, colors: ['#FFD700', '#FF0000'] });
    }
  };

  const startGame = () => {
    setGameStarted(true); setGameOver(false); setLuck(INITIAL_LUCK);
    setHealth(VILLAGE_HEALTH); setWave(1); setMonsters([]); setBuildings([]); 
    setScore(0); setSelectedBuilding(null);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#050000] text-white flex flex-col font-sans select-none overflow-hidden">
      {/* HUD */}
      <div className="p-4 bg-[#8B0000] border-b-2 border-festive-gold flex justify-between items-center z-50 shadow-2xl relative">
        <div className="flex gap-8 items-center">
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-black uppercase">Village Spirit</span><div className="flex items-center gap-2 text-2xl font-black text-red-500"><HomeIcon/> {health}</div></div>
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-black uppercase">Luck Gold</span><div className="flex items-center gap-2 text-2xl font-black text-yellow-400"><Coins/> {luck}</div></div>
          <div className="text-xl font-black text-festive-gold px-4 py-1 border-2 border-festive-gold/40 rounded-xl bg-black/30">WAVE {wave - 1}</div>
        </div>
        <div className="text-3xl font-mono text-white tracking-widest hidden md:block">SCORE: {score}</div>
        <Link href="/" className="px-6 py-2 bg-black/40 border border-festive-gold rounded-full text-xs font-bold hover:bg-white hover:text-black">QUIT</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Battleground */}
        <div className="flex-1 relative bg-[#1a0505] overflow-hidden">
          {/* Enhanced Textures */}
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-10 z-10">
            {MAZE_LAYOUT.map((row, y) => row.map((cell, x) => (
              <div 
                key={`${x}-${y}`} 
                onClick={(e) => { e.stopPropagation(); handleCellClick(x, y); }}
                className={`transition-all border border-white/5 relative group cursor-pointer
                  ${cell === 1 
                    ? 'bg-[#3d2b1f] shadow-inner' // Road Texture
                    : 'bg-[#1a0505] hover:bg-white/5' // Wall Texture
                  }`}
              >
                {cell === 1 ? (
                  /* Road Detail */
                  <div className="absolute inset-0 opacity-20" style={{ 
                    backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
                    backgroundSize: '8px 8px'
                  }} />
                ) : (
                  /* Wall Detail */
                  <div className="absolute inset-0 opacity-10 group-hover:opacity-30 border border-festive-gold/20" />
                )}
                {selectedBuilding?.x === x && selectedBuilding?.y === y && (
                  <div className="absolute inset-0 border-2 border-yellow-400 z-50 animate-pulse" />
                )}
              </div>
            )))}
          </div>

          {/* Projectiles Layer */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-40">
            {projectiles.map(p => (
              <motion.line
                key={p.id}
                x1={`${(p.x / COLS) * 100 + (100 / COLS / 2)}%`}
                y1={`${(p.y / ROWS) * 100 + (100 / ROWS / 2)}%`}
                x2={`${(p.targetX / COLS) * 100 + (100 / COLS / 2)}%`}
                y2={`${(p.targetY / ROWS) * 100 + (100 / ROWS / 2)}%`}
                stroke={p.type === 'cannon' ? '#FF4500' : p.type === 'firecracker' ? '#FFD700' : '#00FF00'}
                strokeWidth={p.type === 'cannon' ? '6' : '3'}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
              />
            ))}
          </svg>

          {/* Buildings Layer */}
          <div className="absolute inset-0 pointer-events-none z-20">
            {buildings.map(b => (
              <div 
                key={`b-${b.id}`}
                className="absolute p-1"
                style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
              >
                <div className="w-full h-full relative flex items-center justify-center pointer-events-auto">
                  {b.type === 'archer' ? <ArcherTower level={b.level} /> : 
                   b.type === 'cannon' ? <CannonTower level={b.level} /> : 
                   <div className="w-full h-full bg-[#8B0000] border-2 border-festive-gold rounded-lg flex flex-col items-center justify-center text-center shadow-xl">
                     <div className="text-xl">{b.type === 'firecracker' ? '🧨' : '🥁'}</div>
                   </div>}
                  <div className="absolute -top-1 -right-1 bg-yellow-400 text-black text-[9px] font-black px-1.5 rounded-full border border-black">
                    Lv.{b.level}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Monsters Layer */}
          <div className="absolute inset-0 pointer-events-none z-30">
            {monsters.map(m => {
              const pos = ACTUAL_PATH[Math.max(0, Math.floor(m.pathIndex))] || ACTUAL_PATH[ACTUAL_PATH.length-1];
              if (m.pathIndex < 0) return null;
              return (
                <div 
                  key={`m-${m.id}`} 
                  className="absolute transition-all duration-100 ease-linear"
                  style={{ left: `${(pos.x / COLS) * 100}%`, top: `${(pos.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
                >
                  <div className={`w-full h-full flex flex-col items-center justify-center ${m.isBoss ? 'scale-150' : 'scale-110'}`}>
                    <div className="text-4xl md:text-5xl drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
                      {m.isBoss ? '🐲' : '👹'}
                    </div>
                    <div className="w-12 h-1.5 bg-black border border-white/20 rounded-full overflow-hidden -mt-1 shadow-lg">
                      <div className="h-full bg-red-600" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-64 bg-[#1a0505] p-4 border-l-2 border-festive-gold flex flex-col gap-4 z-50">
          <h2 className="text-festive-gold font-black text-center text-lg uppercase tracking-tighter">Workshop</h2>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
            {Object.entries(BUILDING_STATS).map(([type, stats]) => (
              <button key={type} onClick={() => setSelectedType(type as BuildingType)}
                className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${selectedType === type ? 'border-white bg-festive-gold text-black shadow-lg' : 'border-festive-gold/30 bg-black/40'} ${luck < stats.cost ? 'opacity-30 grayscale' : ''}`}>
                <div className="text-xl">{stats.icon}</div>
                <div className="flex-1 text-left">
                  <div className="font-black text-[10px] uppercase leading-none">{stats.name}</div>
                  <div className="text-[10px] font-black flex items-center gap-1 mt-1"><Coins size={10}/> {stats.cost}</div>
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {selectedBuilding && (
              <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }}
                className="p-4 bg-yellow-400 text-black rounded-3xl space-y-3 relative shadow-2xl">
                <button onClick={() => setSelectedBuilding(null)} className="absolute top-2 right-2"><X size={18}/></button>
                <div className="font-black text-xs uppercase tracking-tighter">Selected Defense</div>
                <div className="text-xl font-black">{BUILDING_STATS[selectedBuilding.type].name} <span className="text-red-700">Lv.{selectedBuilding.level}</span></div>
                
                {selectedBuilding.level < MAX_LEVEL ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-black">
                      <span>UPGRADE COST</span>
                      <span className="flex items-center gap-1"><Coins size={12}/> {BUILDING_STATS[selectedBuilding.type].upgradeCost * selectedBuilding.level}</span>
                    </div>
                    <button onClick={upgradeBuilding} className="w-full py-3 bg-black text-white font-black rounded-xl flex items-center justify-center gap-2 hover:bg-[#8B0000] active:scale-95 transition-all">
                      <ArrowUp size={18}/> UPGRADE TO LV.{selectedBuilding.level + 1}
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-2 bg-black/10 rounded-lg font-black text-[10px] uppercase italic">Maximum Level Reached</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-[#8B0000] p-12 rounded-[3rem] border-4 border-festive-gold text-center space-y-8 shadow-[0_0_100px_rgba(215,0,0,0.5)]">
              <h1 className="text-6xl font-black text-festive-gold italic uppercase">Nian Defense</h1>
              <div className="text-white text-left space-y-4 text-xs font-bold">
                <p>🏗️ <b>建造 (Build):</b> 点击黑色区域布置防御。</p>
                <p>⭐ <b>升级 (Upgrade):</b> 点击已有的塔进行强化（最高5级）。</p>
                <p>🚧 <b>地形 (Maze):</b> 只能在深色区域建造，保护左侧防线！</p>
              </div>
              <button onClick={startGame} className="w-full py-5 bg-festive-gold text-black font-black rounded-full text-3xl shadow-2xl hover:scale-105 transition-all">START DEFENSE</button>
            </div>
          </motion.div>
        )}

        {gameOver && (
          <motion.div className="fixed inset-0 z-[100] bg-[#8B0000]/98 flex flex-col items-center justify-center p-6 text-center backdrop-blur-xl">
            <h2 className="text-8xl font-black text-white mb-2 drop-shadow-2xl">MISSION FAILED</h2>
            <div className="text-4xl text-festive-gold font-black mb-12 tracking-widest uppercase">Score: {score} | Wave: {wave-1}</div>
            <div className="flex gap-6">
              <button onClick={startGame} className="px-12 py-5 bg-white text-red-600 font-black rounded-full text-2xl hover:bg-festive-gold hover:text-black shadow-2xl transition-all">RETRY</button>
              <Link href="/" className="px-12 py-5 bg-black/40 border-2 border-white text-white font-black rounded-full text-2xl">HOME</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
