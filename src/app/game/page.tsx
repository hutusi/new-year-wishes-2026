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
const INITIAL_LUCK = 200;

type Entity = {
  id: number;
  type: 'firecracker' | 'drum' | 'wall' | 'archer' | 'cannon' | 'catapult';
  x: number;
  y: number;
  health?: number;
  maxHealth?: number;
  lastShot?: number;
};

// ... (keep Monster type)

const BUILDING_TYPES = {
  firecracker: { name: "鞭炮摊", cost: 40, range: 2.5, damage: 2, cooldown: 1000, icon: <Flame className="text-orange-500" /> },
  archer: { name: "弓箭手", cost: 60, range: 6, damage: 5, cooldown: 1200, icon: <Crosshair className="text-green-400" /> },
  cannon: { name: "大炮", cost: 120, range: 3.5, damage: 25, cooldown: 3000, icon: <Bomb className="text-red-500" /> },
  catapult: { name: "投石车", cost: 180, range: 4.5, damage: 50, cooldown: 5000, icon: <Sword className="text-stone-400" /> },
  drum: { name: "大鼓", cost: 80, range: 2, damage: 10, cooldown: 2500, icon: <Wind className="text-blue-400" /> },
  wall: { name: "红墙", cost: 20, health: 100, maxHealth: 100, icon: <div className="w-full h-full bg-[#8B0000] border border-festive-gold rounded-sm shadow-inner" /> },
};

export default function NianMazePro() {
  const [mounted, setMounted] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [luck, setLuck] = useState(INITIAL_LUCK);
  const [health, setHealth] = useState(VILLAGE_HEALTH);
  const [wave, setWave] = useState(1);
  const [monsters, setMonsters] = useState<Monster[]>([]);
  const [buildings, setBuildings] = useState<Entity[]>([]);
  const [selectedType, setSelectedType] = useState<keyof typeof BUILDING_TYPES>('wall');
  const [score, setScore] = useState(0);

  const monsterIdRef = useRef(0);
  const buildingIdRef = useRef(0);
  const gameLoopRef = useRef<any>(null);

  useEffect(() => { setMounted(true); }, []);

  // Game Loop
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

    // 1. Monsters Logic
    const nextMonsters = monsters.map(m => {
      const gridX = Math.floor(m.x);
      const gridY = Math.floor(m.y);
      
      // Look for wall immediately in front (left)
      const targetWallIndex = currentBuildings.findIndex(b => b.type === 'wall' && b.x === Math.floor(m.x - 0.2) && b.y === gridY);
      
      if (targetWallIndex > -1) {
        // Attack Wall
        const wall = currentBuildings[targetWallIndex];
        if (wall.health !== undefined) wall.health -= 2; // Nian is strong!
        if (wall.health && wall.health <= 0) currentBuildings.splice(targetWallIndex, 1);
        return { ...m, isAttacking: true };
      }

      // Move Left
      return { ...m, x: m.x - m.speed, isAttacking: false };
    });

    // 2. Defensive Buildings Logic
    nextMonsters.forEach(m => {
      currentBuildings.forEach(b => {
        if (b.type === 'wall') return;
        const typeData = BUILDING_TYPES[b.type as keyof typeof BUILDING_TYPES] as any;
        const dist = Math.sqrt(Math.pow(b.x - m.x, 2) + Math.pow(b.y - m.y, 2));
        
        if (dist <= typeData.range) {
          if (!b.lastShot || now - b.lastShot >= typeData.cooldown) {
            m.health -= typeData.damage;
            b.lastShot = now;
          }
        }
      });
    });

    // 3. Filtering and Win/Loss
    const remainingMonsters = nextMonsters.filter(m => {
      if (m.x <= 0) {
        setHealth(h => h - 1);
        return false;
      }
      if (m.health <= 0) {
        setLuck(l => l + 30); // Increased reward
        setScore(s => s + 200);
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
    const count = 5 + (wave * 2);

    if (isBossWave) {
      // Add Boss
      newMonsters.push({
        id: monsterIdRef.current++,
        x: COLS + 2,
        y: Math.floor(ROWS / 2),
        health: 500 + (wave * 200),
        maxHealth: 500 + (wave * 200),
        speed: 0.04 + (wave * 0.002),
        isAttacking: false,
        isBoss: true
      });
    }

    for (let i = 0; i < count; i++) {
      newMonsters.push({
        id: monsterIdRef.current++,
        x: COLS + (isBossWave ? 5 : 0) + i * 1.5,
        y: Math.floor(Math.random() * ROWS),
        health: 50 + (wave * 40), 
        maxHealth: 50 + (wave * 40),
        speed: 0.1 + (Math.random() * 0.05) + (wave * 0.005),
        isAttacking: false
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
        maxHealth: typeData.maxHealth,
        lastShot: 0
      };
      setBuildings([...buildings, newBuilding]);
      setLuck(l => l - typeData.cost);
    }
  };

  const manualClick = (mId: number, e: React.MouseEvent) => {
    setMonsters(prev => prev.map(m => m.id === mId ? { ...m, health: m.health - 15 } : m));
    confetti({
      particleCount: 20,
      spread: 60,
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
      {/* Top HUD */}
      <div className="p-4 bg-[#8B0000] border-b-2 border-festive-gold flex justify-between items-center z-30 shadow-2xl">
        <div className="flex gap-8 items-center">
          <div className="flex flex-col">
            <span className="text-[10px] text-festive-gold font-bold uppercase">Village Health</span>
            <div className="flex items-center gap-2 text-2xl font-black text-red-500">
              <HomeIcon /> {health}
            </div>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-festive-gold font-bold uppercase">Luck Coins</span>
            <div className="flex items-center gap-2 text-2xl font-black text-yellow-400">
              <Coins /> {luck}
            </div>
          </div>
          <div className="text-xl font-black text-festive-gold px-4 py-1 border-2 border-festive-gold/30 rounded-lg">
            WAVE {wave - 1}
          </div>
        </div>
        <div className="text-3xl font-mono text-white tracking-tighter">SCORE: {score}</div>
        <Link href="/" className="px-6 py-2 bg-black/40 border border-festive-gold rounded-full text-xs font-bold hover:bg-white hover:text-black transition-all">EXIT</Link>
      </div>

      <div className="flex-1 flex flex-col md:flex-row bg-[#1a0505]">
        {/* Battleground */}
        <div className="flex-1 relative overflow-hidden bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
          {/* Main Grid */}
          <div className="absolute inset-0 grid grid-cols-15 grid-rows-10">
            {[...Array(ROWS * COLS)].map((_, i) => {
              const x = i % COLS;
              const y = Math.floor(i / COLS);
              return (
                <div 
                  key={i} 
                  className="border border-white/5 hover:bg-festive-gold/10 transition-all cursor-crosshair z-10"
                  onClick={() => placeBuilding(x, y)}
                />
              );
            })}
          </div>

          {/* Render Buildings */}
          {buildings.map(b => (
            <div 
              key={`b-${b.id}`}
              className="absolute pointer-events-none z-20"
              style={{ left: `${(b.x / COLS) * 100}%`, top: `${(b.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
            >
              <div className="w-full h-full p-1 flex flex-col items-center justify-center relative">
                <div className={`w-full h-full rounded shadow-xl flex items-center justify-center ${b.type === 'wall' ? '' : 'bg-festive-dark-red border-2 border-festive-gold'}`}>
                  {BUILDING_TYPES[b.type].icon}
                </div>
                {b.health !== undefined && (
                  <div className="absolute bottom-0 w-[80%] h-1 bg-black rounded-full overflow-hidden border border-white/20">
                    <div className="h-full bg-green-500 transition-all" style={{ width: `${(b.health / (b.maxHealth || 1)) * 100}%` }} />
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Render Monsters */}
          {monsters.map(m => (
            <motion.div
              key={`m-${m.id}`}
              className="absolute z-30 cursor-pointer"
              style={{ left: `${(m.x / COLS) * 100}%`, top: `${(m.y / ROWS) * 100}%`, width: `${100/COLS}%`, height: `${100/ROWS}%` }}
              onClick={(e) => manualClick(m.id, e as any)}
            >
              <div className={`w-full h-full flex flex-col items-center justify-center relative ${m.isBoss ? 'scale-[2.5]' : 'scale-125'}`}>
                {m.isBoss && <div className="absolute -top-6 text-[10px] bg-red-600 px-2 rounded-full font-black text-white uppercase tracking-tighter">Boss</div>}
                <div className={`${m.isBoss ? 'text-6xl md:text-7xl' : 'text-4xl md:text-5xl'} transition-transform ${m.isAttacking ? 'animate-bounce' : ''}`}>
                  {m.isBoss ? '🐲' : '👹'}
                </div>
                <div className={`${m.isBoss ? 'w-20' : 'w-12'} h-1.5 bg-black border border-white/30 rounded-full overflow-hidden -mt-1 shadow-lg`}>
                  <div className="h-full bg-red-600" style={{ width: `${(m.health / m.maxHealth) * 100}%` }} />
                </div>
                {m.isAttacking && (
                  <motion.div 
                    animate={{ scale: [1, 2], opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.4 }}
                    className="absolute text-yellow-400 font-bold"
                  >💢</motion.div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Defense Line Visual */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-festive-gold shadow-[0_0_20px_#FFD700] z-40" />
        </div>

        {/* Control Panel */}
        <div className="w-full md:w-64 bg-[#2a0505] p-6 border-l-2 border-festive-gold shadow-2xl flex flex-col gap-4">
          <h2 className="text-festive-gold font-black text-center text-lg mb-4 underline decoration-double">工坊选单</h2>
          
          {(Object.entries(BUILDING_TYPES) as [keyof typeof BUILDING_TYPES, any][]).map(([type, data]) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center gap-4 group ${
                selectedType === type 
                ? 'border-white bg-festive-gold text-festive-dark-red scale-105 shadow-xl' 
                : 'border-festive-gold/30 bg-black/40 hover:border-festive-gold'
              } ${luck < data.cost ? 'opacity-30 grayscale' : ''}`}
            >
              <div className="p-2 bg-black/20 rounded-xl group-hover:rotate-12 transition-transform">{data.icon}</div>
              <div className="flex-1 text-left">
                <div className="font-black text-sm">{data.name}</div>
                <div className="text-xs flex items-center gap-1 font-bold"><Coins size={12}/> {data.cost}</div>
              </div>
            </button>
          ))}

          <div className="mt-auto p-4 bg-black/40 rounded-2xl border border-festive-gold/20">
            <h3 className="text-festive-gold text-xs font-black mb-2 text-center uppercase">Game Instructions</h3>
            <p className="text-[10px] text-white/60 leading-relaxed">
              1. 建立<b>红墙</b>迷宫阻挡年兽。<br/>
              2. 怪物会攻击并摧毁挡路的墙。<br/>
              3. <b>手动点击</b>年兽造成重创！<br/>
              4. 保护村庄黄金防线！
            </p>
          </div>
        </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {!gameStarted && (
          <motion.div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
            <div className="max-w-md w-full bg-festive-dark-red p-12 rounded-[3rem] border-4 border-festive-gold text-center space-y-8 shadow-[0_0_100px_rgba(215,0,0,0.5)]">
              <h1 className="text-6xl font-black text-festive-gold drop-shadow-lg">守护除夕</h1>
              <p className="text-white text-lg leading-relaxed font-medium">
                年兽大军来袭！运用智慧建立迷宫，用爆竹与明灯击退它们。记住：点击年兽可以亲手驱邪！
              </p>
              <button onClick={startGame} className="w-full py-5 bg-festive-gold text-black font-black rounded-full text-3xl shadow-2xl hover:scale-105 transition-transform">
                守卫村庄
              </button>
            </div>
          </motion.div>
        )}

        {gameOver && (
          <motion.div className="fixed inset-0 z-50 bg-[#8B0000]/95 flex flex-col items-center justify-center p-6 text-center">
            <div className="text-9xl mb-4">🏮</div>
            <h2 className="text-7xl font-black text-white mb-2">村庄失守</h2>
            <div className="text-4xl text-festive-gold font-bold mb-12">得分: {score} | 波次: {wave-1}</div>
            <button onClick={startGame} className="px-16 py-5 bg-white text-red-600 font-black rounded-full text-3xl hover:bg-festive-gold hover:text-black transition-all shadow-2xl">
              再战一次
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
