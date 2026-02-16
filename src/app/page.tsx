"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Gift, Heart, Star, Send } from "lucide-react";

const WISHES = [
  { zh: "龙马精神", en: "Spirit of the Dragon and Horse", desc: "Wishing you vigorous health and high spirits!" },
  { zh: "马到成功", en: "Success Upon Arrival", desc: "May you achieve instant success in all your endeavors!" },
  { zh: "一马当先", en: "Always at the Forefront", desc: "May you be a leader and pioneer in your field!" },
  { zh: "骏马奔腾", en: "Galloping Steed", desc: "May your career and life advance at a rapid pace!" },
  { zh: "万事如意", en: "Everything Goes Your Way", desc: "May all your dreams and wishes come true!" },
  { zh: "福星高照", en: "Lucky Star Shines Bright", desc: "May good fortune always smile upon you!" },
];

const HorseSVG = () => (
  <svg viewBox="0 0 200 200" className="w-48 h-48 md:w-64 md:h-64 fill-festive-gold">
    <path d="M40,160 Q60,140 80,140 L120,140 Q140,140 160,160 L160,170 L40,170 Z" />
    <path d="M80,140 L70,80 Q70,40 110,40 Q130,40 140,60 L150,140 Z" />
    <path d="M110,40 Q140,20 160,40 L150,60 Q140,50 110,40" />
    <circle cx="100" cy="70" r="5" fill="black" />
    <path d="M140,60 L170,80 L160,100 Z" opacity="0.8" />
    <path d="M70,80 L40,90 L50,110 Z" opacity="0.8" />
  </svg>
);

export default function Home() {
  const [currentWish, setCurrentWish] = useState<typeof WISHES[0] | null>(null);
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenEnvelope = () => {
    setIsOpening(true);
    setTimeout(() => {
      const randomWish = WISHES[Math.floor(Math.random() * WISHES.length)];
      setCurrentWish(randomWish);
      setIsOpening(false);
    }, 1000);
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 cny-pattern pointer-events-none" />
      
      {/* Decorative Lanterns (Simulated with circles) */}
      <div className="absolute top-0 left-10 hidden md:block">
        <div className="w-12 h-16 bg-festive-dark-red rounded-full border-2 border-festive-gold animate-float" />
        <div className="w-1 h-8 bg-festive-gold mx-auto" />
      </div>
      <div className="absolute top-0 right-10 hidden md:block">
        <div className="w-12 h-16 bg-festive-dark-red rounded-full border-2 border-festive-gold animate-float" style={{ animationDelay: "1s" }} />
        <div className="w-1 h-8 bg-festive-gold mx-auto" />
      </div>

      <main className="z-10 text-center space-y-8 max-w-4xl w-full">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-2xl md:text-3xl font-bold text-festive-gold mb-2 tracking-widest">
            2026 丙午马年
          </h2>
          <h1 className="text-5xl md:text-7xl font-extrabold gold-text drop-shadow-lg mb-4">
            新年快乐
          </h1>
          <p className="text-xl md:text-2xl text-festive-gold/90 font-medium italic">
            Happy Chinese New Year!
          </p>
        </motion.div>

        <motion.div
          className="flex justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 4 }}
        >
          <HorseSVG />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {!currentWish ? (
            <motion.div 
              className="col-span-full flex flex-col items-center"
              whileHover={{ scale: 1.05 }}
            >
              <button
                onClick={handleOpenEnvelope}
                disabled={isOpening}
                className="red-envelope bg-festive-dark-red border-4 border-festive-gold rounded-xl p-8 cursor-pointer flex flex-col items-center space-y-4 group"
              >
                <div className="w-20 h-20 bg-festive-gold rounded-full flex items-center justify-center text-festive-dark-red">
                  {isOpening ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
                      <Sparkles size={40} />
                    </motion.div>
                  ) : (
                    <Gift size={40} className="group-hover:scale-110 transition-transform" />
                  )}
                </div>
                <span className="text-2xl font-bold text-festive-gold">点击领取马年祝福</span>
                <span className="text-sm text-festive-gold/80 italic">Click to receive a Horse Year wish</span>
              </button>
            </motion.div>
          ) : (
            <AnimatePresence>
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="col-span-full bg-festive-gold/10 backdrop-blur-sm border-2 border-festive-gold rounded-2xl p-8 relative"
              >
                <button 
                  onClick={() => setCurrentWish(null)}
                  className="absolute top-4 right-4 text-festive-gold hover:text-white transition-colors"
                >
                  Close
                </button>
                <div className="space-y-4">
                  <h3 className="text-6xl md:text-8xl font-black text-festive-gold">{currentWish.zh}</h3>
                  <h4 className="text-2xl md:text-3xl font-bold text-white">{currentWish.en}</h4>
                  <p className="text-lg md:text-xl text-festive-gold/90 max-w-xl mx-auto">{currentWish.desc}</p>
                </div>
                <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                  <button 
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: '马年大吉',
                          text: `我在马年抽到了：${currentWish.zh}！快来领取你的新年祝福吧！`,
                          url: window.location.origin + '/2026',
                        });
                      } else {
                        const shareUrl = window.location.origin + '/2026';
                        navigator.clipboard.writeText(`我在马年抽到了：${currentWish.zh}！快来领取你的新年祝福吧！ ${shareUrl}`);
                        alert("分享信息已复制！");
                      }
                    }}
                    className="flex items-center justify-center gap-2 px-6 py-2 bg-festive-gold text-festive-dark-red font-bold rounded-full hover:bg-white transition-all"
                  >
                    Share Luck
                  </button>
                  <button 
                    onClick={handleOpenEnvelope}
                    className="flex items-center justify-center gap-2 px-6 py-2 border-2 border-festive-gold text-festive-gold font-bold rounded-full hover:bg-festive-gold/10 transition-colors"
                  >
                    <Send size={18} /> Another Wish
                  </button>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`${currentWish.zh} - ${currentWish.en}: ${currentWish.desc}`);
                      alert("Wish copied to clipboard!");
                    }}
                    className="flex items-center justify-center gap-2 px-6 py-2 border-2 border-festive-gold text-festive-gold font-bold rounded-full hover:bg-festive-gold hover:text-festive-dark-red transition-all"
                  >
                    Copy Wish
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        <footer className="pt-12 text-festive-gold/60 text-sm">
          <div className="flex justify-center gap-6 mb-4">
            <Heart size={20} />
            <Star size={20} />
            <Sparkles size={20} />
          </div>
          <p>© 2026 Year of the Horse. Wishing you a prosperous year!</p>
        </footer>
      </main>

      {/* Decorative Firecrackers (Simulated) */}
      <div className="fixed bottom-10 left-10 space-y-2 opacity-40 hover:opacity-100 transition-opacity cursor-pointer hidden sm:block">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="w-4 h-10 bg-festive-dark-red border border-festive-gold rounded-sm" />
        ))}
        <div className="w-1 h-12 bg-festive-gold mx-auto" />
      </div>
    </div>
  );
}
