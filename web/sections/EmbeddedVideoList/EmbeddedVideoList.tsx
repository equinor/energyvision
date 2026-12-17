'use client';

import { toPlainText } from '@portabletext/react';
import dynamic from 'next/dynamic';
import type { PortableTextBlock } from 'next-sanity';
import { forwardRef, useMemo } from 'react';
import { twMerge } from 'tailwind-merge';
import { Carousel } from '@/core/Carousel/Carousel';
import { CarouselItem } from '@/core/Carousel/CarouselItem';
import { distributeIntoRows } from '@/lib/helpers/distributeIntoRows';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import Blocks from '@/portableText/Blocks';
import type { CookieType } from '@/types';

const IFrame = dynamic(() => import('@/core/IFrame/IFrame'));

export type EmbeddedVideoListItem = {
  id: string;
  videoId?: string;
  orientation?: 'landscape' | 'portrait';
  highlighted?: boolean;
  title?: PortableTextBlock[];
};

export type EmbeddedVideoListData = {
  id: string;
  type: 'embeddedVideoList';
  title?: PortableTextBlock[];
  hideTitle?: boolean;
  ingress?: PortableTextBlock[];
  layoutType?: 'grid' | 'horizontalScroll';
  cookiePolicy?: CookieType[];
  gridColumns?: '2' | '3' | '4' | null;
  items: EmbeddedVideoListItem[];
};

type EmbeddedVideoListProps = {
  data: EmbeddedVideoListData;
  anchor?: string;
  className?: string;
};

const getEmbedUrl = (embedUrl?: string) => {
  if (!embedUrl) return null;
  return embedUrl.trim();
};

const EmbeddedVideoList = forwardRef<HTMLDivElement, EmbeddedVideoListProps>(
  function EmbeddedVideoList({ anchor, data, className }, ref) {
    const orderedItems = useMemo(() => {
      return [...(data.items || [])].sort((left, right) => {
        return (
          Number(Boolean(right.highlighted)) - Number(Boolean(left.highlighted))
        );
      });
    }, [data.items]);

    const featuredItem = orderedItems.find((item) => item.highlighted);
    const featuredItemId = featuredItem?.id;
    const regularItems = orderedItems.filter(
      (item) => item.id !== featuredItemId,
    );
    const visibleItems = regularItems.filter((item) =>
      getEmbedUrl(item.videoId),
    );
    const cookiePolicy = data.cookiePolicy || ['none'];
    const layoutType = data.layoutType ?? 'grid';
    const isSmallScreen = useMediaQuery('(min-width: 640px)');
    const isLargeScreen = useMediaQuery('(min-width: 1024px)');

    const columns = data.gridColumns ?? '3';
    const maxColumns =
      isSmallScreen === false
        ? 1
        : isLargeScreen === false && isSmallScreen === true
          ? 2
          : Number(columns);
    const videoRows = distributeIntoRows(
      visibleItems.map((item, index) => ({ item, index })),
      maxColumns,
    );
    const itemBasisClass = {
      '2': 'sm:basis-[calc(50%-0.75rem)]',
      '3': 'sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)]',
      '4': 'sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(25%-1.125rem)]',
    }[columns];

    const renderVideo = (
      videoItem: EmbeddedVideoListItem,
      videoIndex: number,
    ) => {
      const frameTitle =
        videoItem.title && videoItem.title.length > 0
          ? toPlainText(videoItem.title)
          : `Embedded video ${videoIndex + 1}`;

      return (
        <>
          <div className="rounded-base overflow-hidden">
            <IFrame
              frameTitle={frameTitle}
              url={getEmbedUrl(videoItem.videoId) || ''}
              cookiePolicy={cookiePolicy}
              aspectRatio={
                videoItem.orientation === 'portrait' ? '9:16' : '16:9'
              }
              hasSectionTitle={false}
            />
          </div>
          {videoItem.title && (
            <Blocks value={videoItem.title} className="pt-3 text-sm" />
          )}
        </>
      );
    };

    return (
      <section
        ref={ref}
        id={anchor}
        className={twMerge('max-w-content mx-auto w-full', className)}
      >
        {(data?.title || data?.ingress) && (
          <div className="px-layout-sm lg:px-layout-lg pb-8">
            {data.title && (
              <Blocks
                variant="h2"
                value={data.title}
                className={twMerge(data?.hideTitle && 'sr-only')}
              />
            )}
            {data.ingress && <Blocks variant="ingress" value={data.ingress} />}
          </div>
        )}

        {featuredItem && getEmbedUrl(featuredItem?.videoId) && (
          <div className="px-layout-sm lg:px-layout-lg pb-8">
            <div className="rounded-base overflow-hidden">
              <IFrame
                frameTitle={
                  featuredItem.title && featuredItem.title.length > 0
                    ? toPlainText(featuredItem.title)
                    : 'Featured embedded video'
                }
                url={getEmbedUrl(featuredItem?.videoId) || ''}
                cookiePolicy={cookiePolicy}
                aspectRatio={
                  featuredItem.orientation === 'portrait' ? '9:16' : '16:9'
                }
                hasSectionTitle={false}
              />
            </div>
            {featuredItem.title && (
              <Blocks value={featuredItem.title} className="text-md pt-4" />
            )}
          </div>
        )}

        {layoutType === 'horizontalScroll' && visibleItems.length > 0 ? (
          <Carousel
            displayMode="scroll"
            hideControlsWhenNotOverflowing
            hasSectionTitle={!!data.title}
            title={data.title}
            containerClassName="@container ps-layout-sm"
            listClassName="auto-cols-max pe-0"
            controlsClassName="px-layout-sm"
          >
            {visibleItems.map((videoItem, videoIndex) => (
              <CarouselItem
                key={videoItem.id}
                index={videoIndex}
                className={twMerge(
                  'grow-0 first:pl-0 last:pr-0',
                  videoItem.orientation === 'portrait'
                    ? 'w-[min(90cqw,calc(100vw-var(--spacing-layout-md)),372px)] min-w-[320px]'
                    : 'w-[85cqw] sm:w-[45cqw] lg:w-[32cqw]',
                )}
              >
                {renderVideo(videoItem, videoIndex)}
              </CarouselItem>
            ))}
          </Carousel>
        ) : layoutType === 'grid' ? (
          <div className="px-layout-sm flex flex-col gap-y-12">
            {videoRows.map((row) => (
              <ul
                key={row[0].item.id}
                className="flex flex-wrap justify-center gap-x-6 gap-y-12"
              >
                {row.map(({ item, index }) => (
                  <li
                    key={item.id}
                    className={twMerge(
                      'has-focus-visible:envis-outline dark:has-focus-visible:envis-outline-invert basis-full',
                      itemBasisClass,
                    )}
                  >
                    {renderVideo(item, index)}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        ) : null}
      </section>
    );
  },
);

export default EmbeddedVideoList;
