import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Sparkles } from 'lucide-react';
import { DEFAULT_BUCKET_SEEDS } from '../config/universeDefaults';
import {
  addBucketListItem,
  toggleBucketListItem,
} from '../services/universeFirestore';
import type { BucketCategory, BucketListItem } from '../types';
import { formatKolkataDateTime } from '../utils/istTime';

interface DreamBucketListSectionProps {
  items: BucketListItem[];
  actorName?: string;
}

const CATEGORIES: Array<{ id: BucketCategory; label: string }> = [
  { id: 'romance', label: 'Romance' },
  { id: 'travel', label: 'Travel' },
  { id: 'memories', label: 'Memories' },
  { id: 'milestone', label: 'Milestone' },
  { id: 'everyday', label: 'Everyday' },
];

export default function DreamBucketListSection({
  items,
  actorName = 'Zarnish',
}: DreamBucketListSectionProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<BucketCategory>('romance');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completedNotice, setCompletedNotice] = useState<string | null>(null);

  const completedCount = items.filter((i) => i.completed).length;

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      await addBucketListItem({
        title: title.trim(),
        category,
        addedBy: 'zarnish',
      });
      setTitle('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not add your dream right now. Please check your internet.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item: BucketListItem) => {
    const nextCompleted = !item.completed;
    setTogglingId(item.id);
    setErrorMsg(null);
    try {
      await toggleBucketListItem(item.id, nextCompleted, item.title, actorName);
      if (nextCompleted) {
        setCompletedNotice('Un rêve de plus réalisé ensemble. 💜');
        window.setTimeout(() => {
          setCompletedNotice((cur) =>
            cur === 'Un rêve de plus réalisé ensemble. 💜' ? null : cur
          );
        }, 3200);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not save this dream update right now. Please check your internet.'
      );
    } finally {
      setTogglingId(null);
    }
  };

  const handleSeedStarterDreams = async () => {
    setSeeding(true);
    setErrorMsg(null);
    try {
      for (const seed of DEFAULT_BUCKET_SEEDS) {
        await addBucketListItem(seed);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Could not add starter dreams right now.'
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <section id="bucket-list" className="relative z-10 mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-22">
      <div className="galaxy-glass rounded-[2rem] p-7 sm:p-11">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div>
            <p className="french-accent text-sm sm:text-base">
              Our Dreams · {completedCount} of {items.length} realised
            </p>
            <h2
              className="font-display text-moon-glow mt-2 text-4xl font-semibold tracking-tight text-white sm:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              Nos rêves à deux.
            </h2>
          </div>

          {items.length > 0 && (
            <div className="text-xs text-purple-200/80">
              Permanently synced live
            </div>
          )}
        </div>

        {/* Add Dream Form */}
        <form onSubmit={handleAdd} className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <input
            type="text"
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new dream for us (e.g. Midnight ice cream walk)..."
            className="min-h-[48px] rounded-full border border-purple-200/25 bg-[#120b24]/75 px-5 text-sm text-white placeholder:text-purple-300/45 focus:border-pink-300 focus:outline-none sm:col-span-6"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as BucketCategory)}
            aria-label="Dream category"
            className="min-h-[48px] cursor-pointer rounded-full border border-purple-200/25 bg-[#1b1036] px-4 text-sm text-white focus:border-pink-300 focus:outline-none sm:col-span-3"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={saving}
            className="moon-glow-btn inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 text-sm font-semibold text-white disabled:opacity-60 sm:col-span-3"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Adding...' : 'Add Dream'}</span>
          </button>
        </form>

        {completedNotice && (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-pink-300/40 bg-gradient-to-r from-purple-500/25 via-pink-400/20 to-violet-500/25 px-4 py-3 text-center"
          >
            <span className="french-accent text-lg text-white">{completedNotice}</span>
            <span className="ml-2 text-xs text-purple-100/85">
              One more dream lived together.
            </span>
          </div>
        )}

        {errorMsg && (
          <p role="alert" className="mt-3 rounded-xl border border-pink-300/40 bg-pink-500/20 px-4 py-2 text-xs text-pink-100">
            {errorMsg}
          </p>
        )}

        {/* Dream Checklist */}
        {items.length === 0 ? (
          <div className="galaxy-glass-soft mt-8 rounded-3xl p-8 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-pink-200" aria-hidden="true" />
            <p className="font-display mt-3 text-2xl font-semibold text-white">
              Start our shared bucket list
            </p>
            <p className="mt-1.5 text-sm text-purple-100/75">
              Load our six starter dreams into Firebase or add your own right above.
            </p>
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarterDreams}
              className="moon-glow-btn mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full px-6 text-xs font-semibold text-white disabled:opacity-60"
            >
              <span>{seeding ? 'Saving dreams...' : 'Load Starter Dreams'}</span>
            </button>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-white/10">
            {items.map((item) => (
              <motion.button
                key={item.id}
                type="button"
                layout
                disabled={togglingId === item.id}
                onClick={() => handleToggle(item)}
                className="flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-colors hover:bg-white/5 disabled:opacity-60 sm:px-3"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      item.completed
                        ? 'border-pink-300 bg-gradient-to-br from-purple-400 to-pink-400 text-white'
                        : 'border-purple-200/45 bg-transparent'
                    }`}
                  >
                    {item.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  </span>
                  <div>
                    <span
                      className={`block text-sm sm:text-base ${
                        item.completed
                          ? 'text-purple-200/60 line-through'
                          : 'text-white'
                      }`}
                    >
                      {item.title}
                    </span>
                    {item.completed && item.completedAt && (
                      <span className="mt-0.5 block text-[11px] text-pink-200/75">
                        Completed {formatKolkataDateTime(item.completedAt)}
                      </span>
                    )}
                  </div>
                </div>

                <span className="shrink-0 text-xs text-purple-200/65 capitalize">
                  {item.category}
                </span>
              </motion.button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
