/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Wind, Sparkles, Cpu, Target, Zap, CheckCircle2, ArrowRight, Languages, Volume2, Shield } from 'lucide-react';
import { translations, Language } from './translations';

export default function App() {
  const [lang, setLang] = useState<Language>('fr');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [breathePhaseIndex, setBreathePhaseIndex] = useState(0);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const t = translations[lang];

  // Helper to play subtle feedback sounds
  const playSound = (type: 'click' | 'transition' | 'success') => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    
    osc.connect(g);
    g.connect(ctx.destination);
    
    const now = ctx.currentTime;

    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === 'transition') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(440, now + 0.2);
      g.gain.setValueAtTime(0.03, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
      g.gain.setValueAtTime(0.05, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  };

  // Breathing phases
  const breathePhases = [
    t.breathe.inhale,
    t.breathe.hold,
    t.breathe.exhale,
    t.breathe.release
  ];

  // Language toggle
  const toggleLanguage = () => {
    playSound('click');
    setLang(prev => prev === 'en' ? 'fr' : 'en');
  };

  const handleNextStep = (step: number) => {
    if (step === 2) {
      playSound('success');
    } else {
      playSound('transition');
    }
    setCurrentStep(step);
  };

  // Web Audio API Synthesizer - Softer Ambiance
  const toggleAudio = () => {
    if (isAudioPlaying) {
      if (gainNodeRef.current && audioContextRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioContextRef.current.currentTime, 1.5);
        setTimeout(() => {
          audioContextRef.current?.suspend();
        }, 1500);
      }
      setIsAudioPlaying(false);
    } else {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        gainNodeRef.current = audioContextRef.current.createGain();
        gainNodeRef.current.gain.value = 0;
        gainNodeRef.current.connect(audioContextRef.current.destination);

        const freqs = [146.83, 196.00, 220.00, 293.66]; // D3, G3, A3, D4 (Open Fifth/Harmony)
        
        freqs.forEach(freq => {
          if (!audioContextRef.current || !gainNodeRef.current) return;
          const osc = audioContextRef.current.createOscillator();
          const filter = audioContextRef.current.createBiquadFilter();
          
          osc.type = 'sine';
          osc.frequency.value = freq;
          
          filter.type = 'lowpass';
          filter.frequency.value = 250; // Muffeled, softer
          
          const lfo = audioContextRef.current.createOscillator();
          const lfoGain = audioContextRef.current.createGain();
          lfo.type = 'sine';
          lfo.frequency.value = 0.03 + Math.random() * 0.05;
          lfoGain.gain.value = 30;
          
          lfo.connect(lfoGain);
          lfoGain.connect(filter.frequency);
          lfo.start();
          
          osc.connect(filter);
          filter.connect(gainNodeRef.current);
          osc.start();
        });
      }
      
      audioContextRef.current.resume();
      gainNodeRef.current.gain.setTargetAtTime(0.08, audioContextRef.current.currentTime, 4); // Very soft
      setIsAudioPlaying(true);
    }
    playSound('click');
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setBreathePhaseIndex(prev => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const icons = [
    <Target className="w-6 h-6" />,
    <Sparkles className="w-6 h-6" />,
    <Wind className="w-6 h-6" />,
    <Zap className="w-6 h-6" />
  ];

  const totalSteps = 2; // 0, 1, 2
  const progress = (currentStep / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans selection:bg-rp-yellow/20 overflow-x-hidden relative">
      
      {/* Background Pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #000 1px, transparent 0)', backgroundSize: '40px 40px' }} />

      {/* Progress Bar Container */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-1.5 bg-slate-100">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 20 }}
          className="h-full bg-rp-green shadow-[0_0_10px_rgba(0,122,94,0.3)]"
        />
      </div>

      {/* Top Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b-2 border-slate-100">
        <div className="max-w-6xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-rp-green rounded-xl flex items-center justify-center shadow-[0_4px_0_0_#005A46] transform group-hover:-translate-y-0.5 transition-transform">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-slate-700 hidden sm:block">RP237 <span className="text-rp-red">Innovator</span> Hub</span>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border-2 border-slate-200 text-slate-500 hover:bg-slate-50 active:border-b-0 active:translate-y-0.5 transition-all text-xs font-bold uppercase tracking-wider border-b-4"
            >
              <Languages className="w-4 h-4" />
              {lang.toUpperCase()}
            </button>
            <button 
              onClick={toggleAudio}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all text-xs font-bold uppercase tracking-wider border-b-4 active:border-b-0 active:translate-y-0.5 ${
                isAudioPlaying 
                  ? 'bg-rp-yellow/10 border-rp-yellow text-rp-yellow' 
                  : 'bg-white border-slate-200 text-slate-500'
              }`}
            >
              {isAudioPlaying ? <Volume2 className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="hidden sm:inline">{isAudioPlaying ? t.ambianceActive : t.activateAmbiance}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-32 pb-24 relative z-10 flex flex-col min-h-screen">
        <AnimatePresence mode="wait">
          
          {/* Step 0: Welcome & Breathing */}
          {currentStep === 0 && (
            <motion.div 
              key="step0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col items-center justify-center text-center"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-8 p-6 bg-rp-green/5 rounded-3xl"
              >
                <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-rp-green mb-4">
                  {t.slowDown}
                </h1>
                <p className="text-slate-500 text-xl font-bold max-w-lg mx-auto">
                  {t.hookText} <span className="text-rp-red underline decoration-4 underline-offset-4">{t.liberation}</span>.
                </p>
              </motion.div>

              {/* Duolingo Style Breathing Circle - More Bouncy */}
              <div className="relative flex items-center justify-center w-72 h-72 mb-16">
                <motion.div 
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full border-4 border-slate-100 bg-slate-50/50 shadow-inner"
                />
                
                <motion.div 
                  animate={{ 
                    scale: breathePhaseIndex === 0 ? 1.25 : breathePhaseIndex === 2 ? 0.85 : 1.1,
                    backgroundColor: breathePhaseIndex === 0 ? '#007A5E' : breathePhaseIndex === 2 ? '#CE1126' : '#FCD116',
                    rotate: breathePhaseIndex === 1 ? [0, 5, -5, 0] : 0
                  }}
                  transition={{ 
                    scale: { type: "spring", stiffness: 60, damping: 10, mass: 1 },
                    backgroundColor: { duration: 1.5 },
                    rotate: { duration: 0.5, repeat: breathePhaseIndex === 1 ? Infinity : 0 }
                  }}
                  className="relative w-48 h-48 rounded-full border-b-[8px] border-black/10 flex flex-col items-center justify-center shadow-xl transform cursor-pointer active:scale-95 transition-transform"
                >
                  <AnimatePresence mode="wait">
                    <motion.div 
                      key={breathePhaseIndex}
                      initial={{ opacity: 0, y: 15, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -15, scale: 0.8 }}
                      transition={{ 
                        type: "spring",
                        stiffness: 200,
                        damping: 15
                      }}
                      className="text-center"
                    >
                      <span className="text-white text-lg font-black uppercase tracking-widest">{breathePhases[breathePhaseIndex]}</span>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleNextStep(1)}
                className="group flex items-center gap-4 px-12 py-5 rounded-2xl bg-rp-green text-white font-black text-xl uppercase tracking-wider shadow-[0_6px_0_0_#005A46] hover:shadow-[0_4px_0_0_#005A46] transition-all transform active:translate-y-1 active:shadow-none mb-12"
              >
                {t.ctaStart}
                <ArrowRight className="w-6 h-6" />
              </motion.button>

              <div className="bg-slate-100 rounded-2xl p-4 border-2 border-slate-200">
                <p className="text-sm font-bold text-slate-500 uppercase flex items-center gap-2">
                  <Target className="w-4 h-4 text-rp-red" />
                  RP237 Innovator Protocol v1.0
                </p>
              </div>
            </motion.div>
          )}

          {/* Step 1: The Modules */}
          {currentStep === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="flex-1 flex flex-col"
            >
              <div className="mb-12 text-center">
                <h2 className="text-4xl font-black text-slate-800 mb-2 uppercase tracking-tight">
                  {t.planTitle}
                </h2>
                <p className="text-slate-500 text-lg font-bold">{t.planSubtitle}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
                {t.modules.map((mod, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="p-6 rounded-3xl bg-white border-2 border-slate-200 border-b-6 shadow-sm hover:bg-slate-50 hover:-translate-y-1 transition-all flex flex-col group cursor-pointer"
                    onClick={() => playSound('click')}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-[0_4px_0_0_rgba(0,0,0,0.1)] text-white ${
                        idx === 0 ? 'bg-rp-green' :
                        idx === 1 ? 'bg-rp-red' :
                        idx === 2 ? 'bg-rp-yellow text-slate-800' :
                        'bg-slate-800'
                      }`}>
                        {icons[idx]}
                      </div>
                      <span className="text-xs font-black text-slate-300 uppercase tracking-widest">{t.stepPrefix} 0{idx + 1}</span>
                    </div>
                    
                    <h3 className="text-2xl font-black text-slate-700 mb-2">{mod.title}</h3>
                    <p className="text-sm font-bold text-slate-400 mb-6 uppercase tracking-wider">{mod.concept}</p>
                    
                    <div className="mt-auto bg-slate-50 rounded-2xl p-4 border-2 border-slate-100">
                      <div className="flex items-start gap-4">
                        <CheckCircle2 className="w-5 h-5 text-rp-green shrink-0 mt-0.5" />
                        <p className="text-sm font-bold text-slate-600 leading-tight">{mod.action}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-col items-center gap-8 mt-auto">
                <div className="max-w-md text-center">
                  <p className="text-lg font-bold text-slate-400 italic leading-tight mb-2">
                    "Strength through innovation. Unity through liberation."
                  </p>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-rp-yellow"
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 1.5 }}
                    />
                  </div>
                </div>
                
                <motion.button 
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleNextStep(2)}
                  className="w-full sm:w-auto px-16 py-5 rounded-2xl bg-rp-yellow text-slate-800 font-extrabold text-xl uppercase tracking-widest shadow-[0_6px_0_0_#D4B012] hover:shadow-[0_4px_0_0_#D4B012] active:translate-y-1 active:shadow-none transition-all"
                >
                  {t.acceptChallenge}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Final Buy-in */}
          {currentStep === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex-1 flex flex-col items-center justify-center text-center py-12"
            >
              <div className="w-32 h-32 mb-8 bg-rp-green rounded-full flex items-center justify-center shadow-[0_8px_0_0_#005A46] relative">
                <CheckCircle2 className="w-16 h-16 text-white" />
                <motion.div 
                  animate={{ scale: [1, 1.5, 1], opacity: [0, 0.2, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-0 rounded-full bg-rp-green" 
                />
              </div>
              
              <h2 className="text-5xl font-black text-slate-800 mb-4 uppercase tracking-tighter">
                {t.welcomeOasis}
              </h2>
              
              <p className="text-xl text-slate-500 font-bold max-w-lg mb-12">
                {t.successMsg}
              </p>
              
              <button 
                onClick={() => handleNextStep(0)}
                className="group flex flex-col items-center gap-3"
              >
                <div className="p-4 rounded-2xl bg-white border-2 border-slate-200 border-b-4 hover:bg-slate-50 transition-all active:border-b-0 active:translate-y-1">
                  <Wind className="w-6 h-6 text-slate-400 group-hover:rotate-180 transition-transform duration-500" />
                </div>
                <span className="text-slate-400 text-xs font-black uppercase tracking-[0.2em]">
                  {t.restart}
                </span>
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
