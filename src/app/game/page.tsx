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
const INITIAL_LUCK = 300;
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
  firecracker: { name: "鞭炮摊", cost: 40, range: 2.5, damage: 10, cooldown: 1000, upgradeCost: 40 },
  archer: { name: "弓箭手", cost: 60, range: 7, damage: 15, cooldown: 1200, upgradeCost: 60, singleTarget: true },
  cannon: { name: "大炮", cost: 180, range: 3.5, damage: 60, cooldown: 3500, upgradeCost: 150, aoe: 1.5 },
  drum: { name: "大鼓", cost: 120, range: 2.2, damage: 30, cooldown: 2500, upgradeCost: 100, aoe: 1.0 },
};

// SVG Towers
const ArcherTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-lg">
    <rect x="35" y="40" width="30" height="50" fill="#8B4513" rx="2" />
    <path d="M30,40 L50,10 L70,40 Z" fill="#A0522D" stroke="#FFD700" strokeWidth={level} />
    <text x="50" y="70" textAnchor="middle" fill="white" fontSize="24">🏹</text>
    <text x="50" y="35" textAnchor="middle" fill="#FFD700" fontSize="12" fontWeight="black">Lv.{level}</text>
  </svg>
);

const CannonTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-lg">
    <circle cx="50" cy="65" r="30" fill="#2F4F4F" stroke="#FFD700" strokeWidth={level} />
    <rect x="40" y="20" width="20" height="40" fill="#000" rx="2" />
    <text x="50" y="75" textAnchor="middle" fill="white" fontSize="24">💣</text>
    <text x="50" y="35" textAnchor="middle" fill="#FFD700" fontSize="12" fontWeight="black">Lv.{level}</text>
  </svg>
);

export default function NianDefenseV3() {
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
            // Splash Damage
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
        setLuck(l => l + (m.isBoss ? 500 : 40));
        setScore(s => s + (m.isBoss ? 10000 : 200));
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
        health: 2000 + (wave * 800), maxHealth: 2000 + (wave * 800), 
        speed: 0.07, isBoss: true
      });
    }
    for (let i = 0; i < 6 + wave; i++) {
      newMonsters.push({
        id: monsterIdRef.current++, pathIndex: -i * 2.5,
        health: 200 + (wave * 100), maxHealth: 200 + (wave * 100),
        speed: 0.18 + (wave * 0.01)
      });
    }
    setMonsters(newMonsters);
    setWave(w => w + 1);
  };

  const upgradeBuilding = () => {
    if (!selectedBuilding || selectedBuilding.level >= MAX_LEVEL) return;
    const stats = BUILDING_STATS[selectedBuilding.type];
    const cost = stats.upgradeCost * selectedBuilding.level;
    if (luck >= cost) {
      setBuildings(buildings.map(b => b.id === selectedBuilding.id ? { ...b, level: b.level + 1 } : b));
      setLuck(l => l - cost);
      setSelectedBuilding(null);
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
    <div className="min-h-screen bg-[#0a0101] text-white flex flex-col font-sans select-none overflow-hidden">
      {/* HUD */}
      <div className="p-4 bg-[#8B0000] border-b-2 border-festive-gold flex justify-between items-center z-30 shadow-2xl relative">
        <div className="flex gap-8 items-center">
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-black uppercase">Village Spirit</span><div className="flex items-center gap-2 text-2xl font-black text-red-500"><HomeIcon/> {health}</div></div>
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-black uppercase">Luck Gold</span><div className="flex items-center gap-2 text-2xl font-black text-yellow-400"><Coins/> {luck}</div></div>
          <div className="text-xl font-black text-festive-gold px-4 py-1 border-2 border-festive-gold/40 rounded-xl bg-black/30">WAVE {wave - 1}</div>
        </div>
        <div className="text-3xl font-mono text-white tracking-widest hidden md:block">SCORE: {score}</div>
        <Link href="/" className="px-6 py-2 bg-black/40 border border-festive-gold/50 rounded-full text-xs font-bold hover:bg-white hover:text-black">QUIT</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Stage */}
        <div className="flex-1 relative bg-[#1a0505] overflow-hidden shadow-inner">
          <div className="absolute inset-0 opacity-20 pointer-events-none" 
               style={{ 
                 backgroundImage: `radial-gradient(circle at 2px 2px, #FFD700 1px, transparent 0)`,
                 backgroundSize: '40px 40px' 
               }} />
          
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-10">
            {MAZE_LAYOUT.map((row, y) => row.map((cell, x) => (
              <div key={`${x}-${y}`} onClick={() => handleCellClick(x, y)}
                className={`border border-white/5 transition-all relative
                  ${cell === 1 
                    ? 'bg-gradient-to-br from-yellow-900/20 to-orange-950/30' 
                    : 'bg-[#2a0505] hover:bg-festive-gold/10 cursor-crosshair'}`}
              >
                {cell === 1 && (
                  <div className="absolute inset-0 opacity-10" style={{ 
                    backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 50%)',
                    backgroundSize: '10px 10px'
                  }} />
                )}
              </div>
            )))}
          </div>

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
                initial={{ opacity: 1, pathLength: 0 }}
                animate={{ opacity: 0, pathLength: 1 }}
              />
            ))}
          </svg>

          {buildings.map(b => (
            <div key={`b-${b.id}`} onClick={() => setSelectedBuilding(b)}
              className={`absolute p-1 z-20 transition-transform ${selectedBuilding?.id === b.id ? 'scale-110' : ''}`}
              style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
            >
              <div className="w-full h-full cursor-pointer relative">
                {b.type === 'archer' ? <ArcherTower level={b.level} /> : 
                 b.type === 'cannon' ? <CannonTower level={b.level} /> : 
                 <div className="w-full h-full bg-festive-dark-red border-2 border-festive-gold rounded-lg flex flex-col items-center justify-center text-center">
                   <div className="text-xl">{b.type === 'firecracker' ? '🧨' : '🥁'}</div>
                   <div className="text-[8px] font-bold text-festive-gold uppercase">Lv.{b.level}</div>
                 </div>}
              </div>
            </div>
          ))}

          {monsters.map(m => {
            const pos = ACTUAL_PATH[Math.max(0, Math.floor(m.pathIndex))] || ACTUAL_PATH[ACTUAL_PATH.length-1];
            if (m.pathIndex < 0) return null;
            return (
              <div key={`m-${m.id}`} className="absolute z-30 pointer-events-none"
                style={{ left: `${(pos.x / COLS) * 100}%`, top: `${(pos.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}>
                <div className={`w-full h-full flex flex-col items-center justify-center ${m.isBoss ? 'scale-150' : 'scale-110'}`}>
                  <div className="text-4xl md:text-5xl drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">{m.isBoss ? '🐲' : '👹'}</div>
                  <div className="w-12 h-1.5 bg-black rounded-full overflow-hidden mt-1 border border-white/20 shadow-lg">
                    <div className="h-full bg-red-600" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-64 bg-[#1a0505] p-4 border-l-2 border-festive-gold flex flex-col gap-4">
          <h2 className="text-festive-gold font-black text-center text-lg uppercase tracking-tighter">Workshop</h2>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
            {Object.keys(BUILDING_STATS).map(type => (
              <button key={type} onClick={() => setSelectedType(type as BuildingType)}
                className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${selectedType === type ? 'border-white bg-festive-gold text-black' : 'border-festive-gold/30 bg-black/40'} ${luck < (BUILDING_STATS[type as BuildingType] as any).cost ? 'opacity-30 grayscale' : ''}`}>
                <div className="text-xl">{(BUILDING_STATS[type as BuildingType] as any).icon}</div>
                <div className="flex-1 text-left">
                  <div className="font-black text-[10px] uppercase leading-none">{(BUILDING_STATS[type as BuildingType] as any).name}</div>
                  <div className="text-[10px] font-bold flex items-center gap-1 mt-1"><Coins size={10}/> {(BUILDING_STATS[type as BuildingType] as any).cost}</div>
                </div>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {selectedBuilding && (
              <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }}
                className="p-4 bg-festive-gold text-black rounded-3xl space-y-3 relative shadow-2xl">
                <button onClick={() => setSelectedBuilding(null)} className="absolute top-2 right-2"><X size={18}/></button>
                <div className="font-black text-xs uppercase tracking-tighter">Selected Defense</div>
                <div className="text-xl font-black">{BUILDING_STATS[selectedBuilding.type].name} <span className="text-red-700">Lv.{selectedBuilding.level}</span></div>
                
                {selectedBuilding.level < MAX_LEVEL ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <span>UPGRADE COST</span>
                      <span className="flex items-center gap-1"><Coins size={12}/> {BUILDING_STATS[selectedBuilding.type].upgradeCost * selectedBuilding.level}</span>
                    </div>
                    <button onClick={upgradeBuilding} className="w-full py-3 bg-black text-white font-black rounded-xl flex items-center justify-center gap-2 hover:bg-[#8B0000] active:scale-95 transition-all">
                      <ArrowUp size={18}/> LV.{selectedBuilding.level + 1} UPGRADE
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-2 bg-black/10 rounded-lg font-black text-xs uppercase italic">Maximum Level Reached</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-[#8B0000] p-12 rounded-[3rem] border-4 border-festive-gold text-center space-y-8 shadow-[0_0_100px_rgba(215,0,0,0.5)]">
              <h1 className="text-6xl font-black text-festive-gold italic uppercase">Nian Defense</h1>
              <div className="text-white text-left space-y-4 text-sm opacity-90">
                <p>🏮 <b>大炮 (Cannon):</b> 群体攻击，威力惊人，射程较短。</p>
                <p>🏹 <b>弓箭手 (Archer):</b> 远程狙击，单体攻击，射程极远。</p>
                <p>⭐ <b>升级系统:</b> 最高5级。等级越高，威力、射程与攻速大幅提升。</p>
              </div>
              <button onClick={startGame} className="w-full py-5 bg-festive-gold text-black font-black rounded-full text-3xl shadow-2xl hover:scale-105 transition-all">START DEFENSE</button>
            </div>
          </motion.div>
        )}

        {gameOver && (
          <motion.div className="fixed inset-0 z-50 bg-[#8B0000]/98 flex flex-col items-center justify-center p-6 text-center backdrop-blur-xl">
            <h2 className="text-8xl font-black text-white mb-2 drop-shadow-2xl">MISSION FAILED</h2>
            <div className="text-4xl text-festive-gold font-black mb-12 tracking-widest">FINAL SCORE: {score} | WAVE: {wave-1}</div>
            <div className="flex gap-6">
              <button onClick={startGame} className="px-12 py-5 bg-white text-red-600 font-black rounded-full text-2xl hover:bg-festive-gold hover:text-black transition-all shadow-2xl">RETRY MISSION</button>
              <Link href="/" className="px-12 py-5 bg-black/40 border-2 border-white text-white font-black rounded-full text-2xl">BACK HOME</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
