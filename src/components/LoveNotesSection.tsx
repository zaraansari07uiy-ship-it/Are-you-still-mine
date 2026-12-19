import { useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface LoveReason {
  id: string;
  number: string;
  title: string;
  frontPrompt: string;
  message: string;
}

const LOVE_REASONS: LoveReason[] = [
  {
    id: 'smile',
    number: '01',
    title: 'Your Gentle Smile',
    frontPrompt: 'Tap to read reason 01',
    message:
      'One smile from you, Zarnish, turns an ordinary afternoon into my favorite sunlit memory.',
  },
  {
    id: 'calm',
    number: '02',
    title: 'My Quiet Safe Place',
    frontPrompt: 'Tap to read reason 02',
    message:
      'No matter how busy the world feels, talking with My CUTU feels like stepping into soft lavender mist.',
  },
  {
    id: 'kindness',
    number: '03',
    title: 'Your Warm Kindness',
    frontPrompt: 'Tap to read reason 03',
    message:
      'The gentle care you show in tiny everyday moments makes everyone around you feel deeply loved.',
  },
  {
    id: 'laugh',
    number: '04',
    title: 'Your Little Laugh',
    frontPrompt: 'Tap to read reason 04',
    message:
      'Hearing you laugh over small silly things is still the sweetest melody in my entire universe.',
  },
  {
    id: 'eyes',
    number: '05',
    title: 'The Spark in Your Eyes',
    frontPrompt: 'Tap to read reason 05',
    message:
      'Whenever you talk about something you love, your whole face lights up like a little fairytale.',
  },
  {
    id: 'future',
    number: '06',
    title: 'Every Tomorrow Together',
    frontPrompt: 'Tap to read reason 06',
    message:
      'Every wish I make for the years ahead has your hand in mine and our quiet happiness beside it.',
  },
];

export default function LoveNotesSection() {
  const [openedIds, setOpenedIds] = useState<string[]>(['smile', 'calm', 'kindness']);

  const toggleNote = (id: string) => {
    setOpenedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section
      id="reasons"
      aria-labelledby="love-notes-heading"
      className="relative z-10 mx-auto max-w-6xl px-6 py-16 md:py-22"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#80669F] uppercase">
          <Heart className="h-3.5 w-3.5 fill-[#F3C9DA] text-[#80669F]" aria-hidden="true" />
          <span>Diary Pages · For Zarnish</span>
        </p>
        <h2
          id="love-notes-heading"
          className="font-display mt-2.5 text-3xl font-semibold tracking-tight text-[#3E2E52] md:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          Reasons I Love You, My CUTU
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#6A577F] md:text-base">
          Alternating pastel lavender and dreamy blush pink cards holding just a few of the endless reasons you have my heart.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {LOVE_REASONS.map((note, idx) => {
          const isOpen = openedIds.includes(note.id);
          const isPinkCard = idx % 2 === 1;

          const cardTheme = isPinkCard
            ? isOpen
              ? 'border-[#DDA8BE] bg-gradient-to-br from-[#FFFDF5] via-[#FFFDF5] to-[#F8DDE8]/85 shadow-[0_16px_38px_-20px_rgba(221,168,190,0.45)]'
              : 'border-[#F3C9DA] bg-[#F8DDE8]/60 backdrop-blur-sm hover:-translate-y-0.5 hover:bg-[#F8DDE8]/85'
            : isOpen
              ? 'border-[#D8C8EF] bg-gradient-to-br from-[#FFFDF5] via-[#FFFDF5] to-[#E6DDF5]/80 shadow-[0_16px_38px_-20px_rgba(128,102,159,0.32)]'
              : 'border-[#D8C8EF] bg-[#E6DDF5]/55 backdrop-blur-sm hover:-translate-y-0.5 hover:bg-[#E6DDF5]/80';

          return (
            <button
              key={note.id}
              type="button"
              onClick={() => toggleNote(note.id)}
              aria-expanded={isOpen}
              className={`group flex min-h-[195px] flex-col justify-between rounded-3xl border p-6 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#80669F] focus-visible:outline-none ${cardTheme}`}
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#80669F]">
                  <span>Reason {note.number}</span>
                  {isOpen ? (
                    <Heart
                      className={`h-4 w-4 ${
                        isPinkCard
                          ? 'fill-[#F3C9DA] text-[#9C5C78]'
                          : 'fill-[#D8C8EF] text-[#80669F]'
                      }`}
                      aria-hidden="true"
                    />
                  ) : (
                    <Sparkles
                      className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                        isPinkCard ? 'text-[#DDA8BE]' : 'text-[#80669F]/70'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <h3 className="font-display mt-3 text-2xl font-semibold text-[#3E2E52]">
                  {note.title}
                </h3>
                {isOpen ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#544369]">
                    {note.message}
                  </p>
                ) : (
                  <p className="font-handwritten mt-3 text-lg text-[#80669F]">
                    {note.frontPrompt}
                  </p>
                )}
              </div>

              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#80669F]">
                <Heart
                  className={`h-3 w-3 ${
                    isPinkCard
                      ? 'fill-[#F3C9DA] text-[#9C5C78]'
                      : 'fill-[#D8C8EF] text-[#80669F]'
                  }`}
                  aria-hidden="true"
                />
                <span>{isOpen ? 'Fold note' : 'Open note'}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
