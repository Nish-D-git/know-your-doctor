import { useRef, useState, type PointerEvent, type KeyboardEvent } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { safeImageUrl } from '@/lib/sanitize';

interface BeforeAfterSliderProps {
  beforeUrl: string;
  afterUrl: string;
  title: string;
  beforeLabel?: string;
  afterLabel?: string;
  aspectClass?: string;
}

/**
 * Touch, mouse, and keyboard accessible Before/After image comparison slider.
 * Uses CSS clip-path for crisp, zero-layout-shift performance on phones and laptops.
 */
export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
  beforeLabel = 'Before',
  afterLabel = 'After',
  aspectClass = 'aspect-[4/3]',
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);

  function updateFromClientX(clientX: number) {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, raw)));
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientX(e.clientX);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(100, p + 5));
    }
  }

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label={`Before and after comparison for ${title}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className={`relative ${aspectClass} w-full cursor-ew-resize select-none overflow-hidden rounded-2xl bg-surface-muted touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500`}
    >
      {/* After image fills the full background */}
      <img
        src={safeImageUrl(afterUrl)}
        alt={`${title} — ${afterLabel}`}
        draggable={false}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Before image clipped to current slider position */}
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={safeImageUrl(beforeUrl)}
          alt={`${title} — ${beforeLabel}`}
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Labels */}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-navy-950/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
        {beforeLabel}
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-teal-600/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
        {afterLabel}
      </span>

      {/* Divider line & draggable handle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(10,24,43,0.45)]"
        style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
      >
        <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-navy-950/90 text-teal-300 shadow-elevated transition-transform">
          <MoveHorizontal className="h-4 w-4" />
        </div>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-navy-950/60 px-3 py-1 text-[10px] font-medium text-white/95 backdrop-blur-sm">
        Drag to compare
      </span>
    </div>
  );
}
