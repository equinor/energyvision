'use client';

import type { PortableTextBlock } from '@portabletext/types';
import { Carousel } from '@/core/Carousel/Carousel';
import { CarouselItem } from '@/core/Carousel/CarouselItem';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { twMerge } from '@/lib/twMerge/twMerge';
import Blocks from '@/portableText/Blocks';
import { getBgAndDarkFromBackground } from '@/styles/colorKeyToUtilityMap';
import type { DesignOptions } from '@/types/designOptionsTypes';
import { StatCalloutItem, type StatCalloutItemData } from './StatCalloutItem';

export type StatCalloutData = {
  type: 'statCallout';
  id: string;
  title?: PortableTextBlock[];
  hideTitle?: boolean;
  useHorizontalScroll?: boolean;
  items?: StatCalloutItemData[] | null;
  designOptions?: DesignOptions;
};

type StatCalloutProps = {
  data: StatCalloutData;
  anchor?: string;
  className?: string;
};

export const StatCallout = ({
  data,
  anchor,
  className = '',
}: StatCalloutProps) => {
  const {
    title,
    hideTitle = false,
    useHorizontalScroll = false,
    items: contentItems,
    designOptions,
  } = data;
  const items = contentItems ?? [];
  const { bg, dark } = getBgAndDarkFromBackground(designOptions);
  const hasMoreThanTwoItems = items.length > 2;
  const desktopImageSize = useHorizontalScroll
    ? '372px'
    : hasMoreThanTwoItems
      ? 'min(50vw, 25rem)'
      : '50vw';
  const imageSizes = `auto, (max-width: 639px) max(320px, calc(100vw - 32px)), (max-width: 767px) 372px, ${desktopImageSize}`;

  const aspectRatio: NonNullable<StatCalloutItemData['aspectRatio']> =
    items.length === 1 ? '16:9' : items.length === 2 ? '1:1' : '8:11';
  const itemsWithAspectRatio = items.map((item) => ({
    ...item,
    aspectRatio,
  }));
  const isMedium = useMediaQuery('(min-width: 768px)');
  const shouldUseHorizontalScroll = useHorizontalScroll || isMedium === false;

  if (items.length === 0) return null;

  // Item margins separate rows without adding a gap before captions.
  const cards = itemsWithAspectRatio.map((item) => (
    <li
      key={item.id}
      className={twMerge(
        'row-span-2 mb-6 grid w-full min-w-0 grid-rows-subgrid gap-y-0',
        hasMoreThanTwoItems
          ? 'max-w-[25rem]'
          : items.length === 1
            ? 'max-w-[50%]'
            : '',
      )}
    >
      <StatCalloutItem item={item} imageSizes={imageSizes} />
    </li>
  ));

  return (
    <section
      id={anchor}
      className={twMerge(
        `${bg} ${dark ? 'dark' : ''} flex flex-col gap-6`,
        className,
      )}
    >
      <div className="max-w-content mx-auto w-full">
        {title && (
          <div className="px-layout-sm lg:px-layout-lg">
            <Blocks
              value={title}
              variant="h2"
              blockClassName={hideTitle ? 'sr-only' : ''}
            />
          </div>
        )}
        {shouldUseHorizontalScroll ? (
          <Carousel
            displayMode="scroll"
            hasSectionTitle
            title={title}
            containerClassName={twMerge(
              'ps-layout-sm @container',
              title && !hideTitle && 'mt-6',
            )}
            listClassName="auto-cols-max auto-rows-[minmax(0,1fr)_auto] gap-x-6 gap-y-0 lg:gap-x-6"
            controlsClassName="px-layout-sm"
          >
            {itemsWithAspectRatio.map((item, index) => (
              <CarouselItem
                key={item.id}
                index={index}
                className="row-span-2 grid w-[min(90cqw,calc(100vw-var(--spacing-layout-md)),372px)] min-w-[320px] grow-0 grid-rows-subgrid gap-y-0 first:pl-0 last:pr-0"
              >
                <StatCalloutItem item={item} imageSizes={imageSizes} />
              </CarouselItem>
            ))}
          </Carousel>
        ) : (
          <ul
            className={twMerge(
              'px-layout-sm -mb-6 grid w-full auto-rows-[minmax(0,1fr)_auto] grid-cols-1 gap-x-6 gap-y-0 sm:grid-cols-2',
              hasMoreThanTwoItems && 'lg:grid-cols-3',
              items.length === 2 && 'lg:px-layout-md',
              title && !hideTitle && 'mt-6',
            )}
          >
            {cards}
          </ul>
        )}
      </div>
    </section>
  );
};

export default StatCallout;
