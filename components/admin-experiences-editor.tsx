'use client';

import ExperienceIcon from '@/components/experience-icon';
import type { ExperienceItem } from '@/lib/experiences';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';

function arrayMove<T>(arr: T[], fromIndex: number, toIndex: number) {
  const next = arr.slice();
  const [item] = next.splice(fromIndex, 1);
  if (item === undefined) return arr;
  next.splice(toIndex, 0, item);
  return next;
}

type TypeFilter = 'all' | 'work' | 'project';

export default function AdminExperiencesEditor({
  initialItems,
  dbReady,
}: {
  initialItems: ExperienceItem[];
  dbReady: boolean;
}) {
  const router = useRouter();
  const sortedInitial = useMemo(
    () => [...initialItems].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    [initialItems]
  );
  const [items, setItems] = useState<ExperienceItem[]>(sortedInitial);
  const [baselineItems, setBaselineItems] = useState<ExperienceItem[]>(sortedInitial);
  const itemsRef = useRef<ExperienceItem[]>(sortedInitial);
  const didDropRef = useRef(false);

  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');

  useEffect(() => {
    setItems(sortedInitial);
    setBaselineItems(sortedInitial);
  }, [sortedInitial]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const workCount = useMemo(() => items.filter((i) => i.entryType === 'work').length, [items]);
  const projectCount = useMemo(() => items.filter((i) => i.entryType === 'project').length, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.entryType !== typeFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.role.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, query, typeFilter]);

  const isFiltered = query.trim() !== '' || typeFilter !== 'all';

  async function persistOrder(nextItems: ExperienceItem[]) {
    setOrderError(null);
    setIsSavingOrder(true);
    try {
      const res = await fetch('/api/admin/experiences/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: nextItems.map((i) => i.id) }),
      });

      if (!res.ok) {
        setOrderError('Gagal menyimpan urutan.');
        setItems(baselineItems);
        return;
      }
      setBaselineItems(nextItems);
    } catch {
      setOrderError('Gagal menyimpan urutan.');
      setItems(baselineItems);
      return;
    } finally {
      setIsSavingOrder(false);
    }
  }

  async function handleQuickToggle(e: React.MouseEvent, item: ExperienceItem, field: 'isVisible' | 'isFeatured') {
    e.stopPropagation();
    if (!dbReady || item.id <= 0 || togglingId === item.id) return;

    const nextValue = !item[field];
    setTogglingId(item.id);
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, [field]: nextValue } : x)));

    try {
      const res = await fetch('/api/admin/experiences/quick-toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, field, value: nextValue }),
      });
      if (!res.ok) {
        setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, [field]: !nextValue } : x)));
      }
    } catch {
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, [field]: !nextValue } : x)));
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search & Optional Entry Type Filter */}
      <div className="flex flex-wrap items-center gap-2.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari jabatan, perusahaan, atau tech stack..."
          className="h-9 flex-1 min-w-[13rem] px-3 rounded-lg text-sm bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 focus:outline-none focus:ring-2 focus:ring-black/15"
        />
        {projectCount > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: `Semua (${items.length})` },
                { id: 'work', label: `Work (${workCount})` },
                { id: 'project', label: `Key Projects (${projectCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={[
                  'h-8 rounded-full px-3 text-xs font-medium transition',
                  typeFilter === tab.id
                    ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-950'
                    : 'bg-black/5 dark:bg-white/10 text-gray-700 dark:text-white/75 hover:bg-black/10',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {orderError ? <div className="text-sm text-red-600 dark:text-red-400">{orderError}</div> : null}
      <div className="text-xs text-gray-600 dark:text-white/60">
        {isSavingOrder
          ? 'Menyimpan urutan...'
          : isFiltered
          ? 'Matikan filter/pencarian untuk drag & drop urutan.'
          : 'Drag & drop ikon ≡ untuk ubah urutan, atau klik baris untuk edit detail.'}
      </div>

      {filteredItems.map((item, index) => {
        const disabled = !dbReady || item.id <= 0;
        const canDrag = !disabled && !isFiltered;
        const orderNumber = items.findIndex((x) => x.id === item.id) + 1 || index + 1;
        const isDragging = draggingId === item.id;
        const isOver = overId === item.id && draggingId !== null && draggingId !== item.id;
        const isProject = item.entryType === 'project';

        const metaParts = [item.date, item.role, item.company, item.location].filter(Boolean);

        return (
          <div
            key={item.id}
            data-experience-row="1"
            onClick={() => {
              if (disabled) return;
              if (draggingId !== null) return;
              router.push(`/admin/experiences/${item.id}`);
            }}
            onDragOver={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
            }}
            onDragEnter={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
              setOverId(item.id);
              setItems((prev) => {
                const fromIndex = prev.findIndex((x) => x.id === draggingId);
                const toIndex = prev.findIndex((x) => x.id === item.id);
                if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) return prev;
                return arrayMove(prev, fromIndex, toIndex);
              });
            }}
            onDragLeave={() => {
              if (!canDrag || draggingId === null) return;
              setOverId((current) => (current === item.id ? null : current));
            }}
            onDrop={(e) => {
              if (!canDrag || draggingId === null) return;
              e.preventDefault();
              didDropRef.current = true;
              setDraggingId(null);
              setOverId(null);
              void persistOrder(itemsRef.current);
            }}
            className={[
              'rounded-xl ring-1 ring-inset ring-black/5 dark:ring-white/10 bg-gray-50/70 dark:bg-white/5 p-3.5 sm:p-4',
              'flex flex-wrap sm:flex-nowrap items-center gap-3 cursor-pointer',
              'transition-transform transition-colors duration-150',
              isDragging ? 'opacity-80 scale-[1.01] ring-2 ring-gray-900/15 dark:ring-white/15 shadow-lg shadow-black/5' : '',
              isOver ? 'ring-2 ring-blue-500/25 bg-blue-50/40 dark:bg-white/10' : '',
              disabled ? 'opacity-60 cursor-not-allowed' : 'hover:bg-black/5 dark:hover:bg-white/10',
            ].join(' ')}
          >
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-xs font-semibold text-gray-800 dark:text-white/80">
                {orderNumber}
              </span>
              <button
                type="button"
                draggable={canDrag}
                onClick={(e) => e.stopPropagation()}
                onDragStart={(e) => {
                  if (!canDrag) return;
                  didDropRef.current = false;
                  const row = (e.currentTarget as HTMLElement).closest('[data-experience-row="1"]') as HTMLElement | null;
                  if (row) {
                    const rect = row.getBoundingClientRect();
                    e.dataTransfer.setDragImage(row, rect.width / 2, rect.height / 2);
                  }
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(item.id));
                  setDraggingId(item.id);
                }}
                onDragEnd={() => {
                  setDraggingId(null);
                  setOverId(null);
                  if (!didDropRef.current) {
                    setItems(baselineItems);
                  }
                }}
                disabled={!canDrag}
                aria-label="Drag untuk ubah urutan"
                className="h-9 w-9 rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-gray-600 dark:text-white/60 disabled:opacity-40 cursor-grab active:cursor-grabbing"
              >
                ≡
              </button>
              <span className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white dark:bg-black/20 ring-1 ring-inset ring-black/10 dark:ring-white/10 text-gray-700 dark:text-white/80">
                <ExperienceIcon icon={item.icon} entryType={item.entryType} className="w-4 h-4" />
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-sm sm:text-base text-gray-900 dark:text-white truncate">
                  {item.title}
                </span>
                {isProject && (
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200">
                    Key Project
                  </span>
                )}
                {item.category && (
                  <span className="rounded-full bg-black/5 dark:bg-white/10 px-2 py-0.5 text-[10px] font-medium text-gray-700 dark:text-white/80">
                    {item.category}
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-600 dark:text-white/60 truncate mt-0.5">
                {metaParts.join(' · ') || 'Belum ada keterangan tambahan'}
                {item.highlights.length > 0 ? ` · ${item.highlights.length} poin` : ''}
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto shrink-0">
              <button
                type="button"
                disabled={disabled || togglingId === item.id}
                onClick={(e) => handleQuickToggle(e, item, 'isFeatured')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                  item.isFeatured
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200'
                    : 'bg-black/5 text-gray-600 dark:bg-white/10 dark:text-white/60 hover:bg-black/10',
                ].join(' ')}
              >
                {item.isFeatured ? '★ Featured' : '☆ Standard'}
              </button>

              <button
                type="button"
                disabled={disabled || togglingId === item.id}
                onClick={(e) => handleQuickToggle(e, item, 'isVisible')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition',
                  item.isVisible
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
                    : 'bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-white/70',
                ].join(' ')}
              >
                {item.isVisible ? 'Tampil' : 'Hidden'}
              </button>
            </div>
          </div>
        );
      })}

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-sm text-gray-500 dark:text-white/60">
          Tidak ada item experience yang cocok.
        </div>
      )}
    </div>
  );
}
