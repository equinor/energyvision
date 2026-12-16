'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '@/lib/hooks/usePrefersReducedMotion';
import { CarouselLayout } from './CarouselLayout';
import type { CarouselModeProps } from './types';

export function ScrollCarousel(props: CarouselModeProps) {
  const sliderRef = useRef<HTMLUListElement>(null);
  const [hasOverflow, setHasOverflow] = useState(true);
  const setContainerRef = useCallback(
    (element: HTMLElement | null) => {
      if (typeof props.ref === 'function') return props.ref(element);
      if (props.ref) props.ref.current = element;
    },
    [props.ref],
  );
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const slider = sliderRef.current;
    if (!props.hideControlsWhenNotOverflowing || !slider) return;

    const updateOverflow = () => {
      const width = slider.getBoundingClientRect().width;
      if (width === 0) return;

      const items = Array.from(slider.children);
      if (items.length === 0) {
        setHasOverflow(false);
        return;
      }

      const first = items[0].getBoundingClientRect();
      const last = items[items.length - 1].getBoundingClientRect();
      const itemWidth =
        Math.max(first.right, last.right) - Math.min(first.left, last.left);
      setHasOverflow(itemWidth > width);
    };

    window.addEventListener('resize', updateOverflow);
    updateOverflow();

    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', updateOverflow);
    }

    const observer = new ResizeObserver(updateOverflow);
    observer.observe(slider);
    for (const item of slider.children) observer.observe(item);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateOverflow);
    };
  }, [props.hideControlsWhenNotOverflowing]);

  const scroll = (direction: -1 | 1) => {
    const slider = sliderRef.current;
    if (!slider) return;
    slider.scrollBy({
      left: direction * Math.max(slider.clientWidth * 0.8, 320),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <CarouselLayout
      {...props}
      ref={setContainerRef}
      autoRotation={false}
      showControls={!props.hideControlsWhenNotOverflowing || hasOverflow}
      navigationDisabled={
        props.hideControlsWhenNotOverflowing
          ? !hasOverflow
          : props.itemCount < 2
      }
      state={{
        displayMode: 'scroll',
        itemCount: props.itemCount,
        currentIndex: 0,
      }}
      sliderRef={sliderRef}
      onPrevious={() => scroll(-1)}
      onNext={() => scroll(1)}
    />
  );
}
