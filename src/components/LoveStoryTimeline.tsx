import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarHeart,
  Camera,
  Heart,
  MessageCircleHeart,
  MoonStar,
  Sparkles,
} from 'lucide-react';
import { GENERATED_ASSETS } from '../config/universeDefaults';
import type { TimelineEntry } from '../types';

interface LoveStoryTimelineProps {
  entries: TimelineEntry[];
}

function getIcon(icon: TimelineEntry['icon']) {
  switch (icon) {
    case 'sparkles':
      return Sparkles;
    case 'message':
      return MessageCircleHeart;
    case 'heart':
      return Heart;
    case 'camera':
      return Camera;
    case 'calendar':
      return CalendarHeart;
    default:
      return MoonStar;
  }
}

export default function LoveStoryTimeline({ entries }: LoveStoryTimelineProps) {
  const [imgBroken, setImgBroken] = useState(false);

  return (
    <section id="our-story" className="relative z-10 mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
      <div className="mx-auto max-w-2xl text-center">
        <p className="french-accent text-sm sm:text-base">
          Six chapters · Written in starlight
        </p>
        <h2
          className="font-display text-moon-glow mt-2.5 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          Notre petite histoire ✨
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-purple-100/80 sm:text-base">
          Every chapter below can be personalized with your exact dates and keepsakes anytime — a quiet story of two hearts growing closer.
        </p>
      </div>

      {/* Featured romantic illustration card */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65 }}
        className="galaxy-glass mx-auto mt-10 max-w-3xl overflow-hidden rounded-[2rem] p-3"
      >
        <div className="relative aspect-[16/9] overflow-hidden rounded-[1.5rem] bg-[#1a1034]">
          {!imgBroken ? (
            <img
              src={GENERATED_ASSETS.storyLanterns}
              alt="Two glowing lanterns floating under a lavender moon beside soft blush roses"
              referrerPolicy="no-referrer"
              onError={() => setImgBroken(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-purple-900/60 to-pink-900/40">
              <Heart className="h-10 w-10 text-pink-200" aria-hidden="true" />
            </div>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#120b24]/85 via-[#120b24]/35 to-transparent px-6 py-5 text-center">
            <p className="font-handwritten text-2xl text-purple-50 sm:text-3xl">
              “Somewhere between a thousand stars, I found my favourite one.”
            </p>
          </div>
        </div>
      </motion.div>

      {/* Interactive glowing vertical constellation timeline */}
      <div className="relative mt-16">
        {/* Glowing vertical line */}
        <div
          aria-hidden="true"
          className="absolute top-0 bottom-0 left-5 w-px bg-gradient-to-b from-purple-300/20 via-pink-300/65 to-purple-300/20 md:left-1/2 md:-translate-x-1/2"
        />

        <div className="space-y-10 md:space-y-12">
          {entries.map((entry, idx) => {
            const Icon = getIcon(entry.icon);
            const isLeft = idx % 2 === 0;
            const nodeGlow =
              entry.tone === 'rose'
                ? 'border-pink-200/70 bg-pink-400/25 text-pink-100 shadow-[0_0_24px_rgba(244,114,182,0.55)]'
                : 'border-purple-200/70 bg-purple-400/25 text-purple-100 shadow-[0_0_24px_rgba(192,132,252,0.55)]';

            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.05, 0.2) }}
                className={`relative grid grid-cols-1 items-start md:grid-cols-2 ${
                  isLeft ? '' : ''
                }`}
              >
                {/* Glowing star node */}
                <div
                  aria-hidden="true"
                  className={`absolute top-5 left-5 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border backdrop-blur-md md:left-1/2 ${nodeGlow}`}
                >
                  <Icon className="h-4 w-4" />
                </div>

                {/* Card positioned alternating on desktop, single column on mobile */}
                <div
                  className={`pl-14 md:pl-0 ${
                    isLeft
                      ? 'md:col-start-1 md:pr-12'
                      : 'md:col-start-2 md:pl-12'
                  }`}
                >
                  <article className="galaxy-glass rounded-3xl p-6 transition-transform duration-200 hover:-translate-y-1 sm:p-7">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-purple-200/80">
                      <span>{entry.chapter}</span>
                      <span aria-hidden="true">·</span>
                      <span>{entry.dateLabel}</span>
                    </div>

                    <h3 className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
                      {entry.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-relaxed text-purple-100/82 sm:text-base">
                      {entry.description}
                    </p>

                    {entry.quote && (
                      <p className="font-handwritten mt-4 border-t border-white/10 pt-3.5 text-xl text-pink-200/95">
                        {entry.quote}
                      </p>
                    )}
                  </article>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
