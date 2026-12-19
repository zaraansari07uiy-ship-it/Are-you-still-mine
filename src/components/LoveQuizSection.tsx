import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { DEFAULT_QUIZ_QUESTIONS } from '../config/universeDefaults';

export default function LoveQuizSection() {
  const questions = DEFAULT_QUIZ_QUESTIONS;
  const [step, setStep] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [counts, setCounts] = useState({ a: 0, b: 0, both: 0, tie: 0 });
  const [done, setDone] = useState(false);

  const current = questions[step];
  const chosenOption = selectedIdx !== null ? current.options[selectedIdx] : null;

  const handleChoose = (idx: number) => {
    if (selectedIdx !== null) return;
    const opt = current.options[idx];
    setSelectedIdx(idx);
    setCounts((prev) => ({ ...prev, [opt.points]: prev[opt.points] + 1 }));
  };

  const handleNext = () => {
    if (step + 1 >= questions.length) {
      setDone(true);
    } else {
      setStep((s) => s + 1);
      setSelectedIdx(null);
    }
  };

  const handleReset = () => {
    setStep(0);
    setSelectedIdx(null);
    setCounts({ a: 0, b: 0, both: 0, tie: 0 });
    setDone(false);
  };

  const getResult = () => {
    if (counts.both >= counts.a && counts.both >= counts.b) {
      return {
        title: 'Certified Soulmate Mirror',
        body: 'You two are basically the same soft heart living in two cute people — dramatic together, giggling together, and missing each other constantly.',
      };
    }
    if (counts.a > counts.b) {
      return {
        title: 'Official Princess of Dramatic Love',
        body: 'Zarnish takes the crown! Extra hugs, surprise treats, and forehead kisses are legally required immediately.',
      };
    }
    if (counts.b > counts.a) {
      return {
        title: 'Hopeless Romantic in Chief',
        body: 'Your girlfriend clearly fell way too hard — and judging by this entire galaxy website, she is definitely not hiding it.',
      };
    }
    return {
      title: 'Perfectly Matched Chaos',
      body: 'Dead heat! Which just proves both of you are equally obsessed, equally clingy, and impossibly cute together.',
    };
  };

  const result = getResult();

  return (
    <section id="love-quiz" className="relative z-10 mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-22">
      <div className="galaxy-glass rounded-[2rem] p-7 sm:p-11">
        <div className="text-center">
          <p className="french-accent text-sm sm:text-base">
            Un petit jeu · Playful &amp; Tender
          </p>
          <h2
            className="font-display text-moon-glow mt-2.5 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Who Is More...?
          </h2>
        </div>

        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={current.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.3 }}
              className="mt-8"
            >
              <div className="flex items-center justify-between text-xs text-purple-200/80">
                <span className="font-mono-tabular">
                  Question {step + 1} / {questions.length}
                </span>
                <span>Be honest, ma chérie</span>
              </div>

              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-purple-300 to-pink-300 transition-all duration-300"
                  style={{ width: `${((step + 1) / questions.length) * 100}%` }}
                />
              </div>

              <h3 className="font-display mt-7 text-center text-2xl font-semibold text-white sm:text-3xl">
                {current.question}
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {current.options.map((opt, idx) => {
                  const isPicked = selectedIdx === idx;
                  const dimmed = selectedIdx !== null && !isPicked;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleChoose(idx)}
                      className={`min-h-[54px] cursor-pointer rounded-2xl border px-5 py-3.5 text-left text-sm font-medium transition-all ${
                        isPicked
                          ? 'border-pink-300 bg-pink-400/25 text-white shadow-[0_0_24px_rgba(244,114,182,0.3)]'
                          : dimmed
                            ? 'border-white/10 bg-white/5 text-purple-200/45'
                            : 'border-purple-200/25 bg-white/8 text-purple-50 hover:border-pink-200/60 hover:bg-white/14'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {chosenOption && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-purple-200/25 bg-white/8 p-4 sm:flex-row sm:items-center"
                  >
                    <p className="font-handwritten text-xl text-pink-100">
                      “{chosenOption.reaction}”
                    </p>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="moon-glow-btn min-h-[42px] shrink-0 cursor-pointer rounded-full px-5 text-xs font-semibold text-white whitespace-nowrap"
                    >
                      {step + 1 >= questions.length ? 'See Our Result' : 'Next'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ) : (
            <motion.div
              key="quiz-result"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8 rounded-3xl border border-pink-200/35 bg-gradient-to-br from-purple-500/20 via-transparent to-pink-400/20 p-8 text-center"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/12 text-pink-200">
                <Heart className="h-7 w-7 fill-pink-300 text-pink-200" aria-hidden="true" />
              </div>
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-purple-200">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Our Verdict</span>
              </p>
              <h3 className="font-display mt-1 text-3xl font-semibold text-white sm:text-4xl">
                {result.title}
              </h3>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-purple-100/85 sm:text-base">
                {result.body}
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="moon-glow-btn mt-7 inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-semibold text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play Again</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
