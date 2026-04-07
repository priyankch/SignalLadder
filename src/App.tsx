/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  RefreshCw, 
  Sparkles, 
  Info,
  Check
} from 'lucide-react';
import { cn } from './lib/utils';
import { generateLadder, type LadderData, type Milestone } from './services/geminiService';

type Zone = {
  name: string;
  text: string;
};

const ZONES: Record<string, Zone> = {
  bluff: { name: 'Bluff Zone', text: 'text-slate-500' },
  familiar: { name: 'Familiar Zone', text: 'text-emerald-800' },
  practitioner: { name: 'Practitioner Zone', text: 'text-forest' },
  expert: { name: 'Expert Zone', text: 'text-burgundy' },
};

export default function App() {
  const [topic, setTopic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [ladder, setLadder] = useState<LadderData | null>(null);
  const [checkedLevels, setCheckedLevels] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const data = await generateLadder(topic);
      setLadder(data);
      setCheckedLevels(new Set());
    } catch (err) {
      setError('PROTOCOL ERROR: FAILED TO GENERATE DATA.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLevel = (level: number) => {
    const newChecked = new Set(checkedLevels);
    if (newChecked.has(level)) {
      newChecked.delete(level);
    } else {
      newChecked.add(level);
    }
    setCheckedLevels(newChecked);
  };

  const score = useMemo(() => {
    let total = 0;
    checkedLevels.forEach(level => {
      if (level <= 3) total += 1;
      else if (level <= 7) total += 2;
      else total += 3;
    });
    return total;
  }, [checkedLevels]);

  const currentZone = useMemo(() => {
    if (score <= 4) return ZONES.bluff;
    if (score <= 9) return ZONES.familiar;
    if (score <= 15) return ZONES.practitioner;
    return ZONES.expert;
  }, [score]);

  const resetProgress = () => setCheckedLevels(new Set());
  const startOver = () => {
    setLadder(null);
    setTopic('');
    setCheckedLevels(new Set());
  };

  return (
    <div className="min-h-screen bg-cream selection:bg-burgundy/10">
      <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
        <AnimatePresence mode="wait">
          {!ladder && !isLoading ? (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-16 text-center"
            >
              <div className="space-y-8">
                <div className="flex justify-center">
                  <div className="h-px w-16 bg-ink/10" />
                </div>
                <h1 className="font-serif text-6xl font-light tracking-tight text-ink md:text-8xl">
                  ProofOfX
                </h1>
                <p className="mx-auto max-w-md font-serif text-xl italic text-ink/50">
                  The verification protocol for knowledge depth.
                </p>
              </div>

              <form onSubmit={handleGenerate} className="mx-auto max-w-lg space-y-8">
                <div className="group relative">
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Identify Topic (e.g., Mechanism Design)_"
                    className="w-full border-b border-ink/20 bg-transparent py-6 text-center font-serif text-3xl font-light transition-all focus:border-ink focus:outline-none placeholder:italic placeholder:text-ink/40"
                    autoFocus
                  />
                  <button
                    type="submit"
                    disabled={!topic.trim()}
                    className="mt-12 font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-ink/50 transition-all hover:tracking-[0.4em] hover:text-ink disabled:opacity-10 disabled:hover:tracking-[0.3em]"
                  >
                    INITIATE PROTOCOL
                  </button>
                </div>
                {error && (
                  <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-burgundy">{error}</p>
                )}
              </form>

              <div className="flex flex-wrap justify-center gap-8 pt-12 font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-ink/40">
                {['Mechanism Design', 'Quantum Computing', 'Stoicism', 'Game Theory'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTopic(t)}
                    className="transition-colors hover:text-ink"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex min-h-[60vh] flex-col items-center justify-center space-y-12 text-center"
            >
              <div className="relative">
                <motion.div
                  animate={{ 
                    scale: [1, 1.15, 1],
                    opacity: [0.2, 0.5, 0.2]
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  className="h-32 w-32 rounded-full border border-ink/10"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles size={28} className="text-ink/20" />
                </div>
              </div>
              <div className="space-y-3">
                <h2 className="font-serif text-3xl italic text-ink/80">Climbing the ladder...</h2>
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-ink/50">Protocol: {topic}</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-24"
            >
              <header className="space-y-12 border-b border-ink/10 pb-16">
                <div className="flex items-center justify-between font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-ink/50">
                  <button
                    onClick={startOver}
                    className="flex items-center gap-2 transition-colors hover:text-ink"
                  >
                    <ArrowLeft size={12} />
                    TERMINATE SESSION
                  </button>
                  <button
                    onClick={resetProgress}
                    className="flex items-center gap-2 transition-colors hover:text-ink"
                  >
                    <RefreshCw size={12} />
                    CLEAR DATA
                  </button>
                </div>

                <div className="space-y-6">
                  <h2 className="font-serif text-6xl font-light tracking-tight text-ink md:text-8xl">
                    {ladder?.topic}
                  </h2>
                  <p className="max-w-2xl font-serif text-2xl italic leading-relaxed text-ink/60">
                    {ladder?.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-12 pt-8">
                  <div className="space-y-2">
                    <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-ink/40">Proficiency Score</span>
                    <div className="flex items-baseline gap-3">
                      <span className="font-serif text-5xl font-light">{score}</span>
                      <span className="font-serif text-2xl text-ink/20">/ 20</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-ink/40">Current Status</span>
                    <div className={cn("font-serif text-3xl italic", currentZone.text)}>
                      {currentZone.name}
                    </div>
                  </div>
                </div>
              </header>

              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-[13px] top-6 bottom-6 w-px bg-ink/10" />

                <div className="space-y-16">
                  {ladder?.milestones.map((milestone, idx) => (
                    <MilestoneItem
                      key={milestone.level}
                      milestone={milestone}
                      isChecked={checkedLevels.has(milestone.level)}
                      onToggle={() => toggleLevel(milestone.level)}
                      index={idx}
                    />
                  ))}
                </div>
              </div>

              <footer className="border-t border-ink/10 pt-16 text-center">
                <div className="mx-auto max-w-md space-y-6">
                  <div className="h-px w-12 bg-ink/20 mx-auto" />
                  <p className="font-serif text-base italic leading-relaxed text-ink/50">
                    A true measure of expertise is the ability to recognize the limits of one's own knowledge. Tick only what you have truly mastered.
                  </p>
                </div>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

interface MilestoneItemProps {
  milestone: Milestone;
  isChecked: boolean;
  onToggle: () => void;
  index: number;
}

const MilestoneItem: React.FC<MilestoneItemProps> = ({ 
  milestone, 
  isChecked, 
  onToggle,
  index
}) => {
  const points = milestone.level <= 3 ? 1 : milestone.level <= 7 ? 2 : 3;
  const accentColor = milestone.level > 7 ? 'bg-burgundy' : milestone.level > 3 ? 'bg-forest' : 'bg-ink';

  return (
    <motion.div
      initial={{ opacity: 0, x: -15 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1, duration: 0.8 }}
      className="group relative flex items-start gap-12"
    >
      {/* Timeline Node */}
      <div className="relative z-10 mt-3 flex h-[27px] w-[27px] shrink-0 items-center justify-center">
        <button
          onClick={onToggle}
          className={cn(
            "h-2 w-2 rounded-full transition-all duration-1000 ease-out",
            isChecked 
              ? cn("h-6 w-6", accentColor) 
              : "bg-cream ring-1 ring-ink/10 hover:ring-ink/30"
          )}
        >
          <AnimatePresence>
            {isChecked && (
              <motion.div
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.3 }}
                className="flex items-center justify-center text-white"
              >
                <Check size={12} strokeWidth={4} />
              </motion.div>
            )}
          </AnimatePresence>
        </button>
        
        {/* Bloom Effect */}
        <AnimatePresence>
          {isChecked && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              className={cn("absolute inset-0 rounded-full", accentColor)}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <button
        onClick={onToggle}
        className="flex-1 space-y-3 text-left transition-opacity hover:opacity-70"
      >
        <div className="flex items-center justify-between font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-ink/40">
          <span>Level {milestone.level} • {milestone.type}</span>
          <span>{points} {points === 1 ? 'pt' : 'pts'}</span>
        </div>
        <p className={cn(
          "font-serif text-2xl leading-relaxed transition-colors duration-700",
          isChecked ? "text-ink" : "text-ink/60"
        )}>
          {milestone.text}
        </p>
      </button>
    </motion.div>
  );
}
