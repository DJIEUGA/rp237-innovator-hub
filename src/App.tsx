import React from 'react';
import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUser } from '@clerk/clerk-react';

import { translations, Language, LevelCopy } from './translations';
import { saveUserProgress, fetchUserProgress, submitFeedback } from './lib/supabase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';

type QuizResult = 'idle' | 'correct' | 'wrong';

type ProgressState = {
  selectedLevel: number;
  completedLevels: number[];
  quizSelections: Record<number, number | null>;
  quizResults: Record<number, QuizResult>;
  feedbackCount: number;
};

const STORAGE_KEY = 'rp237-innovator-hub-progress';

const defaultProgressState: ProgressState = {
  selectedLevel: 0,
  completedLevels: [],
  quizSelections: {},
  quizResults: {},
  feedbackCount: 0,
};

export default function App() {
  const { user, isSignedIn, isLoaded } = useUser();
  const [lang, setLang] = useState<Language>('fr');
  const [progress, setProgress] = useState<ProgressState>(defaultProgressState);
  const [feedbackMood, setFeedbackMood] = useState('');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [banner, setBanner] = useState('');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const ambianceAudioRef = useRef<HTMLAudioElement | null>(null);
  const t = translations[lang];

  const Header = lazy(() => import('./components/Header'));

  const playSound = (type: 'click' | 'success') => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = audioContextRef.current ?? new AudioContextClass();
    audioContextRef.current = ctx;

    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    const playDroplet = (startAt: number, startFreq: number, endFreq: number, duration: number, volume: number) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(startFreq, startAt);
      osc.frequency.exponentialRampToValueAtTime(endFreq, startAt + duration);

      filter.type = 'lowpass';
      filter.frequency.value = 2200;

      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startAt);
      osc.stop(startAt + duration);
    };

    if (type === 'click') {
      playDroplet(now, 980, 380, 0.14, 0.035);
    } else {
      playDroplet(now, 880, 360, 0.18, 0.035);
      playDroplet(now + 0.12, 1040, 420, 0.2, 0.03);
    }
  };

  useEffect(() => {
    const audio = new Audio('/Held_by_the_Rain.mp3');
    audio.loop = true;
    audio.volume = 0.5;
    ambianceAudioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = '';
      void audioContextRef.current?.close();
    };
  }, []);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user?.id) return;

    const loadUserProgressFromCloud = async () => {
      try {
        const cloudProgress = await fetchUserProgress(user.id);
        if (cloudProgress) {
          setProgress({
            selectedLevel: cloudProgress.selected_level,
            completedLevels: cloudProgress.completed_levels,
            quizSelections: cloudProgress.quiz_selections,
            quizResults: cloudProgress.quiz_results,
            feedbackCount: cloudProgress.feedback_count,
          });
        }
      } catch (error) {
        console.warn('Failed to load cloud progress:', error);
      }
    };

    void loadUserProgressFromCloud();
  }, [isLoaded, isSignedIn, user?.id]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));

    if (isSignedIn && user?.id) {
      void saveUserProgress(user.id, {
        selected_level: progress.selectedLevel,
        completed_levels: progress.completedLevels,
        quiz_selections: progress.quizSelections,
        quiz_results: progress.quizResults,
        feedback_count: progress.feedbackCount,
      });
    }
  }, [progress, isSignedIn, user?.id]);

  const completedCount = progress.completedLevels.length;
  const progressPercent = (completedCount / t.levels.length) * 100;
  const currentLevelIndex = Math.min(progress.selectedLevel, t.levels.length - 1);
  const currentLevel = t.levels[currentLevelIndex] as LevelCopy;
  const selectedAnswer = progress.quizSelections[currentLevelIndex] ?? null;
  const currentResult = progress.quizResults[currentLevelIndex] ?? 'idle';
  const [slideIndex, setSlideIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // reset carousel to first slide when changing level
    setSlideIndex(0);
  }, [currentLevelIndex]);
  const startXRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const lastMoveTimeRef = useRef<number | null>(null);
  const dragOffsetRef = useRef<number>(0);
  const directionRef = useRef<number>(0); // 1 = forward, -1 = back
  const [dragOffset, setDragOffset] = useState(0);
  const [slideWidth, setSlideWidth] = useState(0);
  const carouselOuterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const measure = () => {
      const el = carouselOuterRef.current;
      if (el) setSlideWidth(el.clientWidth);
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    startXRef.current = e.clientX;
    startTimeRef.current = performance.now();
    lastMoveTimeRef.current = startTimeRef.current;
    dragOffsetRef.current = 0;
    setDragOffset(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (startXRef.current === null) return;
    const currentX = e.clientX;
    const dx = currentX - (startXRef.current ?? 0);
    lastMoveTimeRef.current = performance.now();
    // apply some resistance when dragging beyond bounds
    const maxOverdrag = 80;
    const leftBound = slideIndex === 0 && dx > 0;
    const rightBound = slideIndex === 1 && dx < 0;
    let applied = dx;
    if (leftBound || rightBound) {
      applied = dx * 0.35; // resistance
      if (Math.abs(applied) > maxOverdrag) applied = Math.sign(applied) * maxOverdrag;
    }
    dragOffsetRef.current = applied;
    setDragOffset(applied);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    try { (e.target as Element).releasePointerCapture?.(e.pointerId); } catch {}
    const dx = dragOffsetRef.current;
    const now = performance.now();
    const elapsed = Math.max((now - (startTimeRef.current ?? now)) || 1, 1);
    const velocity = dx / elapsed; // px per ms
    startXRef.current = null;
    startTimeRef.current = null;
    lastMoveTimeRef.current = null;
    dragOffsetRef.current = 0;
    setDragOffset(0);
    const threshold = (slideWidth || 240) * 0.18; // variable threshold
    const flingThreshold = 0.75; // px/ms (~750px/s)
    const isFling = Math.abs(velocity) >= flingThreshold;

    if (dx < -threshold || (isFling && velocity < 0)) {
      directionRef.current = 1;
      setSlideIndex((s) => Math.min(1, s + 1));
    } else if (dx > threshold || (isFling && velocity > 0)) {
      directionRef.current = -1;
      setSlideIndex((s) => Math.max(0, s - 1));
    } else {
      directionRef.current = 0;
      // snap back handled by animate
    }
  };
  const progressSteps = t.levels.map((level, idx) => ({
    label: `Step ${idx + 1}`,
    title: level.title,
    status: progress.completedLevels.includes(idx)
      ? 'completed'
      : idx === currentLevelIndex
      ? 'active'
      : 'upcoming',
  }));

  const toggleLanguage = () => {
    playSound('click');
    setLang((prev) => (prev === 'en' ? 'fr' : 'en'));
  };

  const toggleAudio = () => {
    if (isAudioPlaying) {
      ambianceAudioRef.current?.pause();
      setIsAudioPlaying(false);
    } else {
      void ambianceAudioRef.current?.play().catch(() => {});
      setIsAudioPlaying(true);
    }
    playSound('click');
  };

  const lessonsRef = useRef<HTMLDivElement | null>(null);

  const selectLevel = (levelIndex: number) => {
    playSound('click');
    setProgress((p) => ({ ...p, selectedLevel: levelIndex }));
  };

  const handleStartJourney = () => {
    const levelIndex = progress.completedLevels.length;
    selectLevel(levelIndex);
    // scroll to lessons after a brief delay to let state update
    setTimeout(() => {
      lessonsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
  };

  const selectAnswer = (levelIndex: number, optionIndex: number) => {
    playSound('click');
    setProgress((p) => ({
      ...p,
      quizSelections: { ...p.quizSelections, [levelIndex]: optionIndex },
      quizResults: { ...p.quizResults, [levelIndex]: 'idle' },
    }));
  };

  const handleCheckAnswer = () => {
    if (selectedAnswer === null || selectedAnswer === undefined) return;

    const isCorrect = selectedAnswer === currentLevel.answerIndex;
    const nextCompletedLevels =
      isCorrect && !progress.completedLevels.includes(currentLevelIndex)
        ? [...progress.completedLevels, currentLevelIndex]
        : progress.completedLevels;

    setProgress((p) => ({
      ...p,
      selectedLevel: isCorrect && currentLevelIndex < t.levels.length - 1 ? currentLevelIndex + 1 : p.selectedLevel,
      completedLevels: nextCompletedLevels,
      quizResults: { ...p.quizResults, [currentLevelIndex]: isCorrect ? 'correct' : 'wrong' },
    }));

    playSound(isCorrect ? 'success' : 'click');
  };

  const handleSubmitFeedback = async () => {
    const trimmedNote = feedbackNote.trim();
    if (!trimmedNote && !feedbackMood) return;

    playSound('success');
    setBanner(t.feedback.thanks);
    setProgress((p) => ({ ...p, feedbackCount: p.feedbackCount + 1 }));

    if (isSignedIn && user?.id) {
      await submitFeedback(user.id, {
        mood: feedbackMood,
        note: trimmedNote,
        language: lang,
        completed_levels: completedCount,
      });
    }

    setFeedbackNote('');
    setFeedbackMood('');
  };

  return (
    <div className="min-h-screen bg-white">
      <Suspense fallback={<div />}>
        <Header
          t={t}
          lang={lang}
          toggleLanguage={toggleLanguage}
          toggleAudio={toggleAudio}
          isAudioPlaying={isAudioPlaying}
          isLoaded={!!isLoaded}
          isSignedIn={!!isSignedIn}
        />
      </Suspense>

      <main className="max-w-7xl mx-auto px-6">
        {/* Hero Section - full viewport so headlines + CTA fit on one screen */}
        <section className="mb-10 max-w-2xl min-h-[66vh] md:min-h-[72vh] flex items-center">
          <div>
            <h2 className="text-5xl md:text-6xl font-bold mb-4 leading-tight">{t.slowDown}</h2>
            <p className="text-gray-600 text-lg mb-4">{t.hookText}</p>
            <p className="text-sm text-gray-500 mb-6">{t.encouragement}</p>
            <Button
              size="lg"
              onClick={handleStartJourney}
              className="bg-green-700 hover:bg-green-800 text-white"
            >
              {t.ctaStart}
            </Button>
          </div>
        </section>

        <Separator className="mb-8" />

        <div className="grid md:grid-cols-3 gap-8 mb-5" ref={lessonsRef}>
          {/* Lessons Sidebar */}
          <motion.div
            className="space-y-4 md:sticky md:top-24 self-start"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <div className="md:hidden rounded-2xl border border-gray-200 bg-white shadow-sm p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">{t.journeyTitle}</p>
                  <p className="text-sm font-medium text-gray-700 mt-1">{completedCount}/{t.levels.length} completed</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setIsSidebarOpen((prev) => !prev)}
                  className="text-sm"
                >
                  {isSidebarOpen ? 'Hide' : 'Show'}
                </Button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {(isSidebarOpen || true) && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: 'easeOut' }}
                  className={`${isSidebarOpen ? 'block' : 'hidden'} md:block`}
                >
            <div className="rounded-2xl border border-gray-200 bg-gradient-to-b from-white to-gray-50 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-400 mb-2">{t.journeyTitle}</p>
                  <h3 className="text-lg font-semibold text-gray-900 leading-tight">{t.journeySubtitle}</h3>
                </div>
                <div className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800 border border-green-100">
                  {completedCount}/{t.levels.length}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white border border-gray-200 px-3 py-2">
                  <p className="text-[11px] uppercase tracking-wide text-gray-400">Current</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{currentLevel.title}</p>
                </div>
                <div className="rounded-xl bg-white border border-gray-200 px-3 py-2">
                  <p className="text-[11px] uppercase tracking-wide text-gray-400">Unlocked</p>
                  <p className="text-sm font-semibold text-gray-900 mt-1">{completedCount + 1 <= t.levels.length ? completedCount + 1 : t.levels.length}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 px-1 my-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gray-400">Le parcours pratique</span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>

            <div className="relative pl-1">
              <div className="absolute left-[14px] top-4 bottom-4 w-px bg-gray-200" />
              <motion.div
                className="absolute left-[14px] top-4 w-px origin-top bg-gradient-to-b from-green-700 via-green-500 to-yellow-500"
                initial={false}
                animate={{ height: `calc(${Math.max(progressPercent, 8)}% - 1rem)` }}
                transition={{ type: 'spring', stiffness: 220, damping: 28 }}
              />

              <div className="space-y-3">
            {t.levels.map((level, idx) => {
              const isUnlocked = idx <= completedCount;
              const isSelected = idx === currentLevelIndex;
              const isCompleted = progress.completedLevels.includes(idx);

              return (
                <motion.button
                  key={idx}
                  onClick={() => isUnlocked && selectLevel(idx)}
                  disabled={!isUnlocked}
                  className={`group relative w-full overflow-hidden rounded-2xl border text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-green-700 bg-white shadow-[0_12px_30px_-18px_rgba(0,122,94,0.45)]'
                      : 'border-gray-200 bg-white/85 hover:border-green-200 hover:bg-green-50/40 hover:shadow-sm'
                  } ${!isUnlocked ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'}`}
                  initial={{ opacity: 0, x: 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.32, delay: idx * 0.06, ease: 'easeOut' }}
                  whileHover={isUnlocked ? { x: -4, y: -1 } : undefined}
                  whileTap={isUnlocked ? { x: -6, scale: 0.99 } : undefined}
                >
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full border bg-white shadow-sm">
                    <div className={`h-3.5 w-3.5 rounded-full ${isSelected ? 'bg-green-700' : isCompleted ? 'bg-yellow-500' : 'bg-gray-200'}`} />
                  </div>
                  <div className="p-4 pl-12">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gray-400 mb-1">Step {idx + 1}</p>
                        <p className="text-base font-semibold text-gray-900 leading-tight">{level.title}</p>
                      </div>
                      <div className="shrink-0 flex items-center gap-2">
                        {isCompleted && <Badge className="rounded-full bg-green-50 text-green-800 border-green-100 px-2.5 py-0.5 text-[11px]" variant="outline">Done</Badge>}
                        {!isUnlocked && <Badge className="rounded-full bg-gray-100 text-gray-500 border-gray-200 px-2.5 py-0.5 text-[11px]" variant="outline">Locked</Badge>}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 leading-snug line-clamp-2">{level.subtitle}</p>
                  </div>
                </motion.button>
              );
            })}
              </div>
            </div>

                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Main Content */}
          <div className="md:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLevelIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <Card className="border border-gray-200">
                  <CardHeader className="pb-4 pt-5 px-5">
                    <CardTitle className="text-lg">{currentLevel.title}</CardTitle>
                    <CardDescription className="text-sm">{currentLevel.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="px-5 pb-5">
                    {/* Carousel container */}
                    <div className="relative overflow-hidden">
                      <motion.div
                        ref={carouselOuterRef}
                        className="flex w-full"
                        onPointerDown={handlePointerDown}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        animate={{ x: -(slideIndex * (slideWidth || 0)) + dragOffset }}
                        transition={
                          directionRef.current === 1
                            ? { type: 'spring', stiffness: 320, damping: 28 }
                            : directionRef.current === -1
                            ? { type: 'spring', stiffness: 180, damping: 22 }
                            : { type: 'spring', stiffness: 260, damping: 26 }
                        }
                        style={{ x: 0 }}
                      >
                        {/* Slide 0: Content (Objective, Lesson, Analogy) */}
                        <div className="w-full flex-shrink-0 pr-4">
                          <div className="space-y-4 px-1">
                            <div>
                              <p className="text-sm font-semibold text-gray-700 mb-1">Objective</p>
                              <p className="text-sm text-gray-600">{currentLevel.objective}</p>
                            </div>

                            <Separator />

                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase mb-1">Lesson</p>
                                <p className="text-sm text-gray-700">{currentLevel.lesson}</p>
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-gray-500 uppercase mb-1">{currentLevel.analogyTitle}</p>
                                <p className="text-sm text-gray-700">{currentLevel.analogy}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Slide 1: Quiz */}
                        <div className="w-full flex-shrink-0 pl-4">
                          <div className="space-y-4 px-1">
                            <div>
                              <p className="text-sm font-medium">{currentLevel.question}</p>
                              <div className="space-y-3 mt-2">
                                {currentLevel.options.map((option, idx) => {
                                  const isSelected = selectedAnswer === idx;
                                  const isCorrect = currentResult === 'correct' && idx === currentLevel.answerIndex;
                                  const isWrong = currentResult === 'wrong' && isSelected;

                                  return (
                                    <button
                                      key={idx}
                                      onClick={() => selectAnswer(currentLevelIndex, idx)}
                                      className={`w-full cursor-pointer text-left p-3 rounded-lg border transition-colors text-sm ${
                                        isCorrect
                                          ? 'bg-green-50 border-green-300'
                                          : isWrong
                                          ? 'bg-red-50 border-red-300'
                                          : isSelected
                                          ? 'bg-blue-50 border-blue-300'
                                          : 'border-gray-200 hover:border-gray-300'
                                      }`}
                                    >
                                      {option}
                                    </button>
                                  );
                                })}
                              </div>

                              <div className="mt-4">
                                <Button
                                  onClick={handleCheckAnswer}
                                  disabled={selectedAnswer === null}
                                  className="w-full bg-green-700 hover:bg-green-800 text-white"
                                >
                                  Check answer
                                </Button>
                              </div>

                              {currentResult !== 'idle' && (
                                <motion.p
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className={`text-sm p-3 rounded-lg mt-3 ${
                                    currentResult === 'correct' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                                  }`}
                                >
                                  {currentResult === 'correct' ? currentLevel.success : currentLevel.retry}
                                </motion.p>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>

                      {/* Floating overlay controls */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute left-2 top-1/2 transform -translate-y-1/2 pointer-events-auto">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              directionRef.current = -1;
                              setSlideIndex((s) => Math.max(0, s - 1));
                            }}
                            className="h-10 w-10"
                          >
                            ‹
                          </Button>
                        </div>

                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-auto">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => {
                              directionRef.current = 1;
                              setSlideIndex((s) => Math.min(1, s + 1));
                            }}
                            className="h-10 w-10"
                          >
                            ›
                          </Button>
                        </div>

                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-auto flex items-center gap-2">
                          {[0, 1].map((i) => (
                            <button
                              key={i}
                              onClick={() => {
                                directionRef.current = i > slideIndex ? 1 : i < slideIndex ? -1 : 0;
                                setSlideIndex(i);
                              }}
                              className={`h-2 w-8 rounded-full ${slideIndex === i ? 'bg-green-700' : 'bg-gray-200'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            {/* Progress Card */}
            <Card className="border border-gray-200">
              <CardHeader className="pb-3 pt-4 px-5">
                <CardTitle className="text-base">{t.progressTitle}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 px-5 pb-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Progress</span>
                    <span className="text-sm font-semibold">{completedCount}/{t.levels.length}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    {progressSteps.map((step, idx) => {
                      const isLast = idx === progressSteps.length - 1;
                      const isCompleted = step.status === 'completed';
                      const isActive = step.status === 'active';

                      return (
                        <div key={step.title} className={`flex flex-1 items-start ${!isLast ? 'pr-1' : ''}`}>
                          <button
                            type="button"
                            onClick={() => selectLevel(idx)}
                            className="group flex flex-1 flex-col items-center text-center cursor-pointer"
                            aria-label={`Go to ${step.title}`}
                          >
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${
                                isCompleted
                                  ? 'border-green-700 bg-green-700 text-white'
                                  : isActive
                                  ? 'border-green-700 bg-green-50 text-green-800'
                                  : 'border-gray-300 bg-white text-gray-500 group-hover:border-gray-400'
                              }`}
                            >
                              {isCompleted ? '✓' : idx + 1}
                            </span>
                            <span className="mt-2 text-xs font-medium text-gray-700 leading-tight">{step.label}</span>
                            <span className="mt-1 text-xs text-gray-500 leading-tight">{step.title}</span>
                          </button>
                          {!isLast && (
                            <span
                              className={`mt-4 h-px flex-1 rounded-full ${
                                isCompleted ? 'bg-green-700' : 'bg-gray-200'
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 text-sm">{t.statCompleted}</p>
                    <p className="text-base font-semibold">{completedCount}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm">{t.statFeedback}</p>
                    <p className="text-base font-semibold">{progress.feedbackCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Feedback Card */}
            <Card className="border border-gray-200">
              <CardHeader className="pb-3 pt-4 px-5">
                <CardTitle className="text-base">{t.feedback.title}</CardTitle>
                <CardDescription className="text-sm">{t.feedback.subtitle}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 px-5 pb-5">
                <div>
                  <Label className="text-sm mb-2 block">{t.feedback.prompt}</Label>
                  <div className="flex flex-wrap gap-2">
                    {t.feedback.moods.map((mood) => (
                      <Button
                        key={mood}
                        variant={feedbackMood === mood ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFeedbackMood(mood)}
                        className="text-sm"
                      >
                        {mood}
                      </Button>
                    ))}
                  </div>
                </div>

                <Textarea
                  placeholder={t.feedback.placeholder}
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  className="min-h-24 text-sm"
                />

                <Button 
                  onClick={handleSubmitFeedback} 
                  className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                >
                  {t.feedback.submit}
                </Button>

                {banner && (
                  <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-gray-600">
                    {banner}
                  </motion.p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
