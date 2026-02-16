"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Gift, Heart, Star, Send, Download, Image as ImageIcon, Loader2 } from "lucide-react";
import confetti from "canvas-confetti";

const WISHES = [
  { zh: "龙马精神", en: "Spirit of the Dragon and Horse", desc: "祝您身体健康，精力充沛！" },
  { zh: "马到成功", en: "Success Upon Arrival", desc: "祝您旗开得胜，万事顺遂！" },
  { zh: "一马当先", en: "Always at the Forefront", desc: "祝您敢为人先，勇攀高峰！" },
  { zh: "骏马奔腾", en: "Galloping Steed", desc: "祝您事业生活快步向前！" },
  { zh: "万事如意", en: "Everything Goes Your Way", desc: "祝您心想事成，美梦成真！" },
  { zh: "福星高照", en: "Lucky Star Shines Bright", desc: "祝您好运常在，福气满盈！" },
  { zh: "马到功成", en: "Immediate Success", desc: "祝您马年事业有成，功勋卓越！" },
  { zh: "天马行空", en: "Unconstrained Talent", desc: "祝您灵感迸发，创意无限！" },
  { zh: "跃马扬鞭", en: "Spur the Horse", desc: "祝您在新的一年里奋发图强！" },
  { zh: "快马加鞭", en: "Go with Greater Speed", desc: "祝您进步神速，一日千里！" },
  { zh: "金马贺岁", en: "Golden Horse Greeting", desc: "祝您马年大吉，财源滚滚！" },
  { zh: "马运亨通", en: "Prosperous Horse Luck", desc: "祝您时来运转，马年亨通！" },
  { zh: "马年大吉", en: "Auspicious Horse Year", desc: "祝您马年吉祥，福气安康！" },
  { zh: "马上有福", en: "Immediate Blessings", desc: "祝您福星高照，马上有福！" },
  { zh: "马上发财", en: "Immediate Wealth", desc: "祝您财源广进，金玉满堂！" },
  { zh: "龙腾马跃", en: "Dragon Soars Horse Leaps", desc: "祝您生龙活虎，龙腾马跃！" },
  { zh: "马年鸿运", en: "Great Luck in Horse Year", desc: "祝您鸿运当头，喜事连连！" },
  { zh: "马到平安", en: "Safety and Success", desc: "祝您出入平安，马到成功！" },
  { zh: "马上成名", en: "Immediate Fame", desc: "祝您功成名就，大展宏图！" },
  { zh: "马中之龙", en: "Leading Horse", desc: "祝您脱颖而出，马中之龙！" },
  { zh: "老马识途", en: "Wise as an Old Horse", desc: "祝您睿智聪颖，识途通达！" },
  { zh: "马力十足", en: "Full of Horse Power", desc: "祝您元气满满，冲劲十足！" },
  { zh: "马祥如意", en: "Auspicious Horse Luck", desc: "祝您岁岁平安，马祥如意！" },
  { zh: "策马驰骋", en: "Ride with Speed", desc: "祝您人生如画，纵马驰骋！" },
];

const Lantern = ({ delay = 0, x = "10%" }) => (
  <motion.div 
    className="absolute top-0 flex flex-col items-center z-0 pointer-events-none"
    style={{ left: x }}
    animate={{ 
      rotate: [ -5, 5, -5 ],
    }}
    transition={{ 
      rotate: { duration: 4, repeat: Infinity, ease: "easeInOut", delay }
    }}
  >
    <div className="w-1 h-24 bg-festive-gold/60" />
    <div className="relative w-20 h-24 bg-festive-dark-red rounded-3xl border-2 border-festive-gold shadow-[0_0_20px_rgba(255,215,0,0.3)] flex items-center justify-center">
      <div className="font-bold text-festive-gold text-2xl">福</div>
      {/* Lantern Tassels */}
      <div className="absolute -bottom-8 flex gap-1.5">
        <div className="w-1 h-10 bg-festive-gold/80 rounded-full" />
        <div className="w-1 h-12 bg-festive-gold rounded-full" />
        <div className="w-1 h-10 bg-festive-gold/80 rounded-full" />
      </div>
    </div>
  </motion.div>
);

const BackgroundEffects = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Hanging Lanterns */}
      <Lantern x="8%" delay={0} />
      <Lantern x="28%" delay={1} />
      <Lantern x="72%" delay={2} />
      <Lantern x="92%" delay={0.5} />
      
      {/* Falling Red Envelopes */}
      {[...Array(15)].map((_, i) => (
        <motion.div
          key={`env-${i}`}
          className="absolute text-4xl md:text-5xl opacity-40 filter drop-shadow-md"
          initial={{ 
            top: -100, 
            left: `${Math.random() * 100}%`,
            rotate: Math.random() * 360
          }}
          animate={{ 
            top: "110vh",
            rotate: 720,
            x: [0, 30, -30, 0]
          }}
          transition={{ 
            top: { duration: 10 + Math.random() * 8, repeat: Infinity, ease: "linear", delay: Math.random() * 10 },
            rotate: { duration: 10 + Math.random() * 8, repeat: Infinity, ease: "linear", delay: Math.random() * 10 },
            x: { duration: 3 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" }
          }}
        >
          🧧
        </motion.div>
      ))}
    </div>
  );
};

export default function Home() {
  const [currentWish, setCurrentWish] = useState<typeof WISHES[0] | null>(null);
  const [isOpening, setIsOpening] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const posterRef = useRef<HTMLDivElement>(null);

  const triggerFireworks = () => {
    const duration = 6 * 1000;
    const animationEnd = Date.now() + duration;

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      // Beautiful varied firework bursts
      const particleCount = 120 * (timeLeft / duration);
      
      // Side bursts
      confetti({ 
        particleCount, 
        spread: 70,
        origin: { x: 0, y: 0.8 },
        colors: ['#FFD700', '#D70000', '#FF4500'],
        startVelocity: 60,
        gravity: 0.8,
        scalar: 1.2,
        ticks: 200
      });
      confetti({ 
        particleCount, 
        spread: 70,
        origin: { x: 1, y: 0.8 },
        colors: ['#FFD700', '#D70000', '#FF8C00'],
        startVelocity: 60,
        gravity: 0.8,
        scalar: 1.2,
        ticks: 200
      });

      // Center gold sparkle
      if (Math.random() > 0.5) {
        confetti({
          particleCount: 80,
          spread: 100,
          origin: { x: randomInRange(0.3, 0.7), y: randomInRange(0.3, 0.6) },
          colors: ['#FFD700', '#FFFFFF', '#FFFC00'],
          startVelocity: 30,
          gravity: 0.5,
          scalar: 0.8,
          shapes: ['circle']
        });
      }
    }, 400);
  };

  const handleOpenEnvelope = () => {
    setIsOpening(true);
    setTimeout(() => {
      const randomWish = WISHES[Math.floor(Math.random() * WISHES.length)];
      setCurrentWish(randomWish);
      setIsOpening(false);
      triggerFireworks();
    }, 1000);
  };

  const savePoster = async () => {
    if (posterRef.current === null) return;
    setIsGenerating(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(posterRef.current, { 
        cacheBust: true,
        pixelRatio: 2, // Ensure high quality
      });
      const link = document.createElement('a');
      link.download = `马年祝福-${currentWish?.zh}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to generate poster', err);
      alert("生成海报失败，请稍后再试");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-4 bg-festive-red">
      <div className="absolute inset-0 cny-pattern pointer-events-none opacity-20" />
      <BackgroundEffects />
      
      {/* Hidden Poster for Generation */}

      <main className="z-10 text-center space-y-8 max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-2"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-festive-gold tracking-[0.5em]">
            2026 丙午马年
          </h2>
          <h1 className="text-6xl md:text-8xl font-black gold-text drop-shadow-2xl">
            恭贺新禧
          </h1>
          <p className="text-lg md:text-xl text-festive-gold/80 font-medium tracking-widest">
            HAPPY CHINESE NEW YEAR
          </p>
        </motion.div>

        <div className="flex flex-col items-center mt-8">
          {!currentWish ? (
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <button
                onClick={handleOpenEnvelope}
                disabled={isOpening}
                className="red-envelope bg-festive-dark-red border-4 border-festive-gold rounded-3xl p-10 cursor-pointer flex flex-col items-center space-y-6 group relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/20" />
                <div className="w-24 h-24 bg-festive-gold rounded-full flex items-center justify-center text-festive-dark-red shadow-inner z-10">
                  {isOpening ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                      <Sparkles size={48} />
                    </motion.div>
                  ) : (
                    <text className="text-5xl font-bold">福</text>
                  )}
                </div>
                <div className="z-10 text-center">
                  <span className="text-3xl font-bold text-festive-gold block">点击拆红包</span>
                  <span className="text-sm text-festive-gold/70 mt-2 block tracking-widest uppercase">Open Red Envelope</span>
                </div>
              </button>
            </motion.div>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full bg-festive-dark-red/40 backdrop-blur-md border-2 border-festive-gold rounded-3xl p-10 relative shadow-2xl"
              >
                <div className="space-y-6">
                  <h3 className="text-7xl md:text-9xl font-black gold-text">{currentWish.zh}</h3>
                  <h4 className="text-2xl md:text-3xl font-bold text-white tracking-widest opacity-90">{currentWish.en}</h4>
                  <p className="text-xl md:text-2xl text-festive-gold max-w-xl mx-auto leading-relaxed">{currentWish.desc}</p>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row flex-wrap justify-center gap-3 px-4">
                  <button 
                    onClick={() => {
                      const shareText = `我在马年抽到了：${currentWish.zh}！快来领取你的新年祝福吧！`;
                      const shareUrl = window.location.origin + '/2026';
                      const fullMessage = `${shareText} ${shareUrl}`;
                      
                      if (navigator.share) {
                        navigator.share({
                          text: fullMessage,
                        }).catch(() => {
                          navigator.clipboard.writeText(fullMessage);
                        });
                      } else {
                        navigator.clipboard.writeText(fullMessage);
                      }
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-festive-gold text-festive-dark-red text-sm font-black rounded-full hover:bg-white hover:scale-105 transition-all shadow-lg"
                  >
                    分享好运 / Share
                  </button>
                  <button 
                    onClick={savePoster}
                    disabled={isGenerating}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-festive-dark-red text-sm font-black rounded-full hover:bg-festive-gold hover:scale-105 transition-all shadow-lg disabled:opacity-70"
                  >
                    {isGenerating ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Download size={18} />
                    )}
                    {isGenerating ? "生成中..." : "保存海报 / Poster"}
                  </button>
                  <button 
                    onClick={handleOpenEnvelope}
                    className="flex items-center justify-center gap-2 px-5 py-2.5 border-2 border-festive-gold text-festive-gold text-sm font-bold rounded-full hover:bg-festive-gold/10 transition-colors"
                  >
                    <Send size={18} /> 再试一次 / Again
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <footer className="pt-16 text-festive-gold/40 text-sm tracking-widest uppercase">
          <div className="flex justify-center gap-8 mb-6">
            <Heart size={24} className="opacity-50" />
            <Star size={24} className="opacity-50" />
            <Sparkles size={24} className="opacity-50" />
          </div>
          <p>© 2026 丙午马年 · 岁序更新 · 福满乾坤</p>
        </footer>
      </main>

      <div className="fixed bottom-10 left-10 space-y-3 opacity-30 hover:opacity-100 transition-opacity cursor-pointer hidden sm:block">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="w-5 h-12 bg-festive-dark-red border border-festive-gold rounded-sm shadow-md" />
        ))}
        <div className="w-1 h-16 bg-festive-gold mx-auto" />
      </div>
    </div>
  );
}
