'use client';
import {
  type AccordionContentProps as _AccordionContentProps,
  AccordionContent,
} from '@radix-ui/react-accordion';
import { type ComponentPropsWithoutRef, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';
import type { Variants } from './Accordion';

type ContentElementProps = ComponentPropsWithoutRef<'div'> & {
  'data-state'?: 'open' | 'closed';
  inertWhenClosed?: boolean;
};

const ContentElement = forwardRef<HTMLDivElement, ContentElementProps>(
  function ContentElement(
    { 'data-state': state, inertWhenClosed, ...rest },
    ref,
  ) {
    return (
      <div
        {...rest}
        ref={ref}
        data-state={state}
        aria-hidden={state === 'closed'}
        inert={inertWhenClosed && state === 'closed' ? true : undefined}
      />
    );
  },
);

export type AccordionContentProps = {
  variant?: Variants;
} & _AccordionContentProps;

export const Content = forwardRef<HTMLDivElement, AccordionContentProps>(
  function Content(
    { variant = 'primary', children, className = '', ...rest },
    ref,
  ) {
    const variantClassName: Partial<Record<Variants, string>> = {
      primary: `grid grid-rows-[0fr] overflow-hidden
    data-closed:invisible
    data-open:visible
    data-open:grid-rows-[1fr]
    motion-safe:data-closed:[transition:visibility_0s_300ms]
    motion-safe:data-closed:animate-accordionContentClose
    motion-safe:data-open:animate-accordionContentOpen`,
      menu: `max-xl:overflow-hidden
    max-xl:data-closed:h-0
    data-closed:invisible
    data-open:visible
    max-xl:data-open:[transition-delay:0s]
    max-xl:[transition:visibility_0s_0.2s]
    max-xl:motion-safe:data-closed:animate-slideDown
    max-xl:motion-safe:data-open:animate-slideUp
    xl:motion-safe:data-closed:[transition:visibility_0s_300ms]
    xl:motion-safe:data-closed:animate-menuFadeOut
    xl:motion-safe:data-open:animate-menuFadeIn
    `,
      simpleMenu: `max-xl:overflow-hidden
    max-xl:data-closed:h-0
    data-closed:invisible
    data-open:visible
    max-xl:data-open:[transition-delay:0s]
    max-xl:[transition:visibility_0s_0.2s]
    max-xl:motion-safe:data-closed:animate-slideDown
    max-xl:motion-safe:data-open:animate-slideUp`,
    };

    const getVariantBody = () => {
      switch (variant) {
        case 'menu':
          return (
            <div className="xl:bg-white-100 contents xl:absolute xl:top-[260px] xl:right-0 xl:left-0 xl:mx-auto xl:block">
              {children}
            </div>
          );
        case 'simpleMenu':
          return <div className="py-6 pl-4 xl:py-10">{children}</div>;

        default:
          return (
            <div className="min-h-0 overflow-hidden">
              <div className="border-slate-80 dark:border-white-100 mb-6 ml-2.5 flex flex-col gap-6 border-l border-dashed pt-0 pr-4 pb-6 pl-7">
                {children}
              </div>
            </div>
          );
      }
    };

    return (
      <AccordionContent {...rest} asChild>
        <ContentElement
          ref={ref}
          className={twMerge(`${variantClassName[variant]}`, className)}
          inertWhenClosed={variant === 'menu'}
        >
          {getVariantBody()}
        </ContentElement>
      </AccordionContent>
    );
  },
);
