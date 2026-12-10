"use client";

import { useRef, useState, useCallback, type ReactNode } from "react";

type Props = {
  onRefresh: () => Promise<void> | void;
  children: ReactNode;
  disabled?: boolean;
};

const THRESHOLD = 64;

export function PullToRefresh({ onRefresh, children, disabled }: Props) {
  const startY = useRef(0);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const elRef = useRef<HTMLDivElement>(null);

  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || refreshing) return;
      const scrollTop = elRef.current?.scrollTop ?? 0;
      if (scrollTop <= 0) {
        startY.current = e.touches[0].clientY;
      } else {
        startY.current = 0;
      }
    },
    [disabled, refreshing],
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || refreshing || !startY.current) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0) {
        setPull(Math.min(dy * 0.45, 96));
      }
    },
    [disabled, refreshing],
  );

  const onTouchEnd = useCallback(async () => {
    if (disabled || refreshing) return;
    if (pull >= THRESHOLD) {
      setRefreshing(true);
      setPull(THRESHOLD);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPull(0);
      }
    } else {
      setPull(0);
    }
    startY.current = 0;
  }, [disabled, refreshing, pull, onRefresh]);

  return (
    <div
      ref={elRef}
      className="flex-1 overflow-y-auto overflow-x-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        WebkitOverflowScrolling: "touch",
        overscrollBehaviorY: "contain",
      }}
    >
      <div
        className="flex items-center justify-center transition-[height] duration-150"
        style={{ height: pull || (refreshing ? THRESHOLD : 0) }}
      >
        {(pull > 8 || refreshing) && (
          <div className="flex flex-col items-center gap-1 text-[11px] text-ink-300">
            <svg
              className={refreshing || pull >= THRESHOLD ? "ptr-spinner" : ""}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M12 3a9 9 0 1 0 9 9"
                stroke="#22E1D9"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span>{refreshing ? "Обновление…" : pull >= THRESHOLD ? "Отпустите" : "Потяните"}</span>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
