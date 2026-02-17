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
  firecracker: { name: "鞭炮摊", cost: 40, range: 2.5, damage: 5, cooldown: 800, upgradeCost: 30 },
  archer: { name: "弓箭手", cost: 60, range: 6, damage: 8, cooldown: 1000, upgradeCost: 50 },
  cannon: { name: "大炮", cost: 150, range: 4, damage: 40, cooldown: 3000, upgradeCost: 100 },
  drum: { name: "大鼓", cost: 100, range: 2, damage: 20, cooldown: 2000, upgradeCost: 80 },
};

// SVG Icons for towers
const ArcherTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-lg">
    <rect x="30" y="40" width="40" height="50" fill="#8B4513" rx="2" />
    <rect x="25" y="30" width="50" height="15" fill="#A0522D" rx="2" />
    <path d="M40,30 L50,10 L60,30 Z" fill="#FFD700" />
    <text x="50" y="70" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">🏹</text>
    {level > 1 && <circle cx="50" cy="20" r="5" fill="#FFD700" className="animate-pulse" />}
  </svg>
);

const CannonTower = ({ level }: { level: number }) => (
  <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-lg">
    <rect x="20" y="60" width="60" height="30" fill="#2F4F4F" rx="5" />
    <rect x="30" y="40" width="40" height="25" fill="#4F4F4F" rx="2" />
    <rect x="40" y="20" width="20" height="30" fill="#000" rx="2" />
    <text x="50" y="75" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold">💣</text>
    {level > 1 && <rect x="45" y="10" width="10" height="15" fill="#FFD700" />}
  </svg>
);

export default function NianDefenseAdvanced() {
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
    
    // 1. Move Monsters
    const nextMonsters = monsters.map(m => ({ ...m, pathIndex: m.pathIndex + m.speed }));

    // 2. Towers Attack & Spawn Projectiles
    const newProjectiles: Projectile[] = [];
    buildings.forEach(b => {
      const stats = BUILDING_STATS[b.type];
      const levelMultiplier = 1 + (b.level - 1) * 0.5;
      
      if (now - b.lastShot >= stats.cooldown / levelMultiplier) {
        // Find target
        const target = nextMonsters.find(m => {
          if (m.pathIndex < 0) return false;
          const pos = ACTUAL_PATH[Math.floor(m.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
          const dist = Math.sqrt(Math.pow(b.x - pos.x, 2) + Math.pow(b.y - pos.y, 2));
          return dist <= stats.range;
        });

        if (target) {
          const tPos = ACTUAL_PATH[Math.floor(target.pathIndex)] || ACTUAL_PATH[ACTUAL_PATH.length-1];
          target.health -= stats.damage * levelMultiplier;
          b.lastShot = now;
          
          newProjectiles.push({
            id: projectileIdRef.current++,
            x: b.x, y: b.y,
            targetX: tPos.x, targetY: tPos.y,
            type: b.type
          });
        }
      }
    });

    setProjectiles(prev => [...prev, ...newProjectiles].slice(-20));
    setTimeout(() => setProjectiles([]), 200); // Clear animations after 200ms

    // 3. Filter finished or dead
    const remainingMonsters = nextMonsters.filter(m => {
      if (m.pathIndex >= ACTUAL_PATH.length - 1) {
        setHealth(h => h - 1);
        return false;
      }
      if (m.health <= 0) {
        setLuck(l => l + (m.isBoss ? 300 : 35));
        setScore(s => s + (m.isBoss ? 5000 : 150));
        return false;
      }
      return true;
    });

    setMonsters(remainingMonsters);
    if (health <= 0) setGameOver(true);
    if (remainingMonsters.length === 0 && !gameOver && gameStarted) spawnWave();
  };

  const spawnWave = () => {
    const newMonsters: Monster[] = [];
    const isBossWave = wave % 3 === 0;
    if (isBossWave) {
      newMonsters.push({
        id: monsterIdRef.current++, pathIndex: 0, 
        health: 1500 + (wave * 500), maxHealth: 1500 + (wave * 500), 
        speed: 0.08, isBoss: true
      });
    }
    for (let i = 0; i < 5 + wave; i++) {
      newMonsters.push({
        id: monsterIdRef.current++, pathIndex: -i * 3,
        health: 150 + (wave * 80), maxHealth: 150 + (wave * 80),
        speed: 0.2 + (wave * 0.01)
      });
    }
    setMonsters(newMonsters);
    setWave(w => w + 1);
  };

  const handleCellClick = (x: number, y: number) => {
    const existing = buildings.find(b => b.x === x && b.y === y);
    if (existing) {
      setSelectedBuilding(existing);
      return;
    }

    if (MAZE_LAYOUT[y][x] === 1) return;
    const stats = BUILDING_STATS[selectedType];
    if (luck >= stats.cost) {
      setBuildings([...buildings, { id: buildingIdRef.current++, type: selectedType, x, y, level: 1, lastShot: 0 }]);
      setLuck(l => l - stats.cost);
    }
  };

  const upgradeBuilding = () => {
    if (!selectedBuilding) return;
    const stats = BUILDING_STATS[selectedBuilding.type];
    const cost = stats.upgradeCost * selectedBuilding.level;
    if (luck >= cost) {
      setBuildings(buildings.map(b => b.id === selectedBuilding.id ? { ...b, level: b.level + 1 } : b));
      setLuck(l => l - cost);
      setSelectedBuilding(null);
      confetti({ particleCount: 30, spread: 60, colors: ['#FFD700'] });
    }
  };

  const startGame = () => {
    setGameStarted(true); setGameOver(false); setLuck(INITIAL_LUCK);
    setHealth(VILLAGE_HEALTH); setWave(1); setMonsters([]); setBuildings([]); 
    setScore(0); setSelectedBuilding(null);
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black text-white flex flex-col font-sans select-none overflow-hidden">
      {/* HUD */}
      <div className="p-4 bg-[#8B0000] border-b-2 border-festive-gold flex justify-between items-center z-30">
        <div className="flex gap-6 items-center">
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-bold">HEALTH</span><div className="flex items-center gap-2 text-xl font-black text-red-500"><HomeIcon size={18}/> {health}</div></div>
          <div className="flex flex-col"><span className="text-[10px] text-festive-gold font-bold">LUCK</span><div className="flex items-center gap-2 text-xl font-black text-yellow-400"><Coins size={18}/> {luck}</div></div>
          <div className="bg-black/20 px-3 py-1 rounded border border-festive-gold/30 text-festive-gold font-bold">WAVE {wave - 1}</div>
        </div>
        <div className="text-2xl font-mono tracking-tighter">SCORE: {score}</div>
        <Link href="/" className="px-4 py-1 border border-festive-gold/50 rounded-full text-xs">EXIT</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row">
        {/* Stage */}
        <div className="flex-1 relative bg-[#1a0505] overflow-hidden">
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-10">
            {MAZE_LAYOUT.map((row, y) => row.map((cell, x) => (
              <div key={`${x}-${y}`} onClick={() => handleCellClick(x, y)}
                className={`border border-white/5 transition-all ${cell === 1 ? 'bg-orange-950/10' : 'bg-[#2a0505] hover:bg-festive-gold/10'}`}
              />
            )))}
          </div>

          {/* Projectiles */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-40">
            {projectiles.map(p => (
              <motion.line
                key={p.id}
                x1={`${(p.x / COLS) * 100 + (100 / COLS / 2)}%`}
                y1={`${(p.y / ROWS) * 100 + (100 / ROWS / 2)}%`}
                x2={`${(p.targetX / COLS) * 100 + (100 / COLS / 2)}%`}
                y2={`${(p.targetY / ROWS) * 100 + (100 / ROWS / 2)}%`}
                stroke={p.type === 'cannon' ? '#FF4500' : p.type === 'firecracker' ? '#FFD700' : '#FFF'}
                strokeWidth={p.type === 'cannon' ? '4' : '2'}
                initial={{ opacity: 1 }}
                animate={{ opacity: 0 }}
              />
            ))}
          </svg>

          {/* Buildings */}
          {buildings.map(b => (
            <div key={`b-${b.id}`} onClick={() => setSelectedBuilding(b)}
              className="absolute pointer-events-auto z-20 cursor-help"
              style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
            >
              <div className="w-full h-full relative flex items-center justify-center">
                {b.type === 'archer' ? <ArcherTower level={b.level} /> : 
                 b.type === 'cannon' ? <CannonTower level={b.level} /> : 
                 <div className="w-full h-full bg-festive-dark-red border-2 border-festive-gold rounded-lg flex items-center justify-center text-2xl">
                   {BUILDING_STATS[b.type].name[0]}
                 </div>}
                <div className="absolute -top-1 -right-1 bg-festive-gold text-black text-[8px] font-bold px-1 rounded-full">Lv.{b.level}</div>
              </div>
            </div>
          ))}

          {/* Monsters */}
          {monsters.map(m => {
            const pos = ACTUAL_PATH[Math.max(0, Math.floor(m.pathIndex))] || ACTUAL_PATH[ACTUAL_PATH.length-1];
            if (m.pathIndex < 0) return null;
            return (
              <div key={`m-${m.id}`} className="absolute z-30 pointer-events-none"
                style={{ left: `${(pos.x / COLS) * 100}%`, top: `${(pos.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}>
                <div className={`w-full h-full flex flex-col items-center justify-center ${m.isBoss ? 'scale-150' : 'scale-110'}`}>
                  <div className="text-3xl md:text-4xl">{m.isBoss ? '🐲' : '👹'}</div>
                  <div className="w-10 h-1 bg-black rounded-full overflow-hidden mt-1 border border-white/20">
                    <div className="h-full bg-red-600" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sidebar */}
        <div className="w-full md:w-64 bg-[#2a0505] p-4 border-l-2 border-festive-gold flex flex-col gap-3">
          <h2 className="text-festive-gold font-black text-center text-sm mb-2 uppercase tracking-widest">Workshop</h2>
          {Object.keys(BUILDING_STATS).map(type => (
            <button key={type} onClick={() => setSelectedType(type as BuildingType)}
              className={`p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${selectedType === type ? 'border-white bg-festive-gold text-black' : 'border-festive-gold/30 bg-black/40'} ${luck < (BUILDING_STATS[type as BuildingType] as any).cost ? 'opacity-30' : ''}`}>
              <div className="font-bold text-xs">{BUILDING_STATS[type as BuildingType].name}</div>
              <div className="text-[10px] ml-auto flex items-center gap-1 font-bold"><Coins size={10}/> {BUILDING_STATS[type as BuildingType].cost}</div>
            </button>
          ))}

          {/* Upgrade Menu */}
          <AnimatePresence>
            {selectedBuilding && (
              <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}
                className="mt-auto p-4 bg-festive-gold text-black rounded-2xl space-y-3 relative">
                <button onClick={() => setSelectedBuilding(null)} className="absolute top-2 right-2"><X size={16}/></button>
                <div className="font-black text-sm uppercase">{BUILDING_STATS[selectedBuilding.type].name} Lv.{selectedBuilding.level}</div>
                <div className="text-[10px] font-bold">NEXT UPGRADE: <Coins size={10} className="inline"/> {BUILDING_STATS[selectedBuilding.buildingType as BuildingType]?.upgradeCost * selectedBuilding.level || 50}</div>
                <button onClick={upgradeBuilding} className="w-full py-2 bg-black text-white font-black rounded-lg flex items-center justify-center gap-2 hover:bg-festive-dark-red">
                  <ArrowUp size={16}/> UPGRADE
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Intro Modal */}
      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-[#8B0000] p-10 rounded-3xl border-4 border-festive-gold text-center space-y-6 shadow-[0_0_50px_rgba(255,215,0,0.3)]">
              <h1 className="text-5xl font-black text-festive-gold">年兽防御 2.0</h1>
              <p className="text-white opacity-80 text-sm">
                <b>升级说明:</b><br/>
                1. 现在你可以点击已有的塔进行<b>等级提升</b>！<br/>
                2. 各种塔拥有独特的<b>射程与威力</b>。<br/>
                3. 你无法再直接点击年兽，必须依靠防御建筑。<br/>
                守护村庄，直到最后！
              </p>
              <button onClick={startGame} className="w-full py-4 bg-festive-gold text-black font-black rounded-full text-2xl shadow-xl">开始守卫</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
