"use client";

import { useEffect, useRef, useState } from "react";
import type { TabId } from "@/types/rpg";

interface SmartScrollBarState {
  headerVisible: boolean;
  bottomNavVisible: boolean;
}

const HEADER_HIDE_OFFSET_PX = 40;
const SCROLL_DEAD_ZONE_PX = 9;
const BOTTOM_REVEAL_THRESHOLD_PX = 48;
const MIN_SCROLLABLE_RANGE_PX = 120;

/**
 * Tracks vertical scroll direction with an iOS-safe dead-zone and elastic
 * overscroll guard so Top Header and Bottom Navigation smoothly auto-hide
 * on downward scroll and never get stuck hidden.
 */
export function useSmartScrollBars(activeTab: TabId): SmartScrollBarState {
  const [headerVisible, setHeaderVisible] = useState(true);
  const [bottomNavVisible, setBottomNavVisible] = useState(true);

  const lastYRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  // Reset bars and scroll position cleanly whenever the user switches tabs
  useEffect(() => {
    setHeaderVisible(true);
    setBottomNavVisible(true);
    lastYRef.current = 0;

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [activeTab]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const evaluateScroll = () => {
      rafRef.current = null;

      const docEl = document.documentElement;
      const maxScroll = Math.max(0, docEl.scrollHeight - window.innerHeight);

      // Clamp to [0, maxScroll] to ignore iOS Safari elastic bounce overscroll
      const currentY = Math.max(0, Math.min(window.scrollY, maxScroll));

      // Short pages (e.g. Focus tab) should never hide navigation
      if (maxScroll < MIN_SCROLLABLE_RANGE_PX) {
        setHeaderVisible(true);
        setBottomNavVisible(true);
        lastYRef.current = currentY;
        return;
      }

      // Near top of page: always reveal both bars
      if (currentY <= HEADER_HIDE_OFFSET_PX) {
        setHeaderVisible(true);
        setBottomNavVisible(true);
        lastYRef.current = currentY;
        return;
      }

      const nearBottom =
        currentY >= maxScroll - BOTTOM_REVEAL_THRESHOLD_PX;
      const delta = currentY - lastYRef.current;

      // Ignore micro finger jitter inside dead-zone
      if (Math.abs(delta) < SCROLL_DEAD_ZONE_PX) {
        if (nearBottom) {
          setBottomNavVisible(true);
        }
        return;
      }

      if (delta > 0) {
        // Scrolling DOWN past 40px
        setHeaderVisible(false);
        setBottomNavVisible(nearBottom);
      } else {
        // Scrolling UP
        setHeaderVisible(true);
        setBottomNavVisible(true);
      }

      lastYRef.current = currentY;
    };

    const onScrollOrResize = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(evaluateScroll);
    };

    // Initial check in case content height changes right after tab mount
    evaluateScroll();

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [activeTab]);

  return { headerVisible, bottomNavVisible };
}
