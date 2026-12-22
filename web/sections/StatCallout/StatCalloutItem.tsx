import type { PortableTextBlock } from '@portabletext/types';
import { Image } from '@/core/Image/Image';
import type { Image as ImageType } from '@/core/Image/imageUtilities';
import { twMerge } from '@/lib/twMerge/twMerge';
import Blocks from '@/portableText/Blocks';
import {
  type ColorKeys,
  colorKeyToUtilityMap,
} from '@/styles/colorKeyToUtilityMap';
import { StatCalloutBackgroundVideo } from './StatCalloutBackgroundVideo';

export type StatCalloutItemData = {
  id: string;
  aspectRatio?: '16:9' | '1:1' | '8:11';
  title?: PortableTextBlock[];
  ingress?: PortableTextBlock[];
  caption?: PortableTextBlock[];
  titleVerticalAlignment?: 'top' | 'center' | 'bottom';
  backgroundType?: 'image' | 'video' | 'color' | 'imageText';
  backgroundImage?: ImageType;
  backgroundVideo?: { src?: string; title?: string };
  backgroundColor?: { backgroundUtility?: ColorKeys; dark?: boolean };
  icon?: ImageType;
  useWhite?: boolean;
};

const titleAlignment = {
  top: 'justify-start',
  center: 'justify-center',
  bottom: 'justify-end',
} as const;

// Lazy images use their actual width; fallbacks also cover the server-rendered grid.
const imageSizes =
  'auto, (max-width: 639px) max(320px, calc(100vw - 32px)), (max-width: 767px) 372px, 50vw';

export const StatCalloutItem = ({ item }: { item: StatCalloutItemData }) => {
  const isImageText = item.backgroundType === 'imageText';
  const alignment = isImageText
    ? titleAlignment.top
    : titleAlignment[item.titleVerticalAlignment ?? 'center'];
  const aspectRatio = item.aspectRatio ?? '8:11';
  const aspectClassName =
    aspectRatio === '16:9'
      ? 'aspect-video'
      : aspectRatio === '1:1'
        ? 'aspect-square'
        : 'aspect-8/11';
  const imageAspectClassName =
    aspectRatio === '16:9'
      ? 'aspect-[40/9]'
      : aspectRatio === '1:1'
        ? 'aspect-[5/2]'
        : 'aspect-[20/11]';
  const cardColor = item.backgroundColor?.backgroundUtility
    ? colorKeyToUtilityMap[item.backgroundColor.backgroundUtility]
    : undefined;
  const backgroundVideoSrc = !isImageText && item.backgroundVideo?.src;
  const cardHasImage =
    !backgroundVideoSrc && Boolean(item.backgroundImage?.asset);
  const icon = item.icon?.asset && (
    <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center px-20 pt-16 pb-12">
      <div className="relative h-full w-full">
        <Image
          image={item.icon}
          fill
          grid="xs"
          sizes={imageSizes}
          aspectRatio="original"
          className="text-slate-80 dark:text-white-100 absolute inset-0"
          imageClassName={`h-full w-full object-contain ${
            item.useWhite ? 'brightness-0 invert' : ''
          }`}
        />
      </div>
    </div>
  );

  return (
    <figure className="row-span-2 grid h-full w-full min-w-0 grid-rows-subgrid gap-y-0">
      <div
        className={twMerge(
          'rounded-card relative h-full w-full min-w-0 overflow-hidden',
          isImageText
            ? 'grid grid-cols-1 grid-rows-[2fr_3fr]'
            : aspectClassName,
          cardColor?.background ?? 'bg-gray-20',
          (item.useWhite || cardColor?.dark) && 'dark',
        )}
      >
        {backgroundVideoSrc && (
          <StatCalloutBackgroundVideo src={backgroundVideoSrc} />
        )}
        {isImageText && (
          <div
            className={twMerge(
              'relative w-full min-w-0 self-stretch',
              imageAspectClassName,
            )}
          >
            {cardHasImage && (
              <Image
                image={item.backgroundImage}
                fill
                grid="xs"
                sizes={imageSizes}
                aspectRatio="original"
                className="absolute inset-0"
                imageClassName="object-cover"
              />
            )}
          </div>
        )}
        {!isImageText && cardHasImage && (
          <Image
            image={item.backgroundImage}
            fill
            grid="xs"
            sizes={imageSizes}
            aspectRatio={aspectRatio}
            className="absolute inset-0"
            imageClassName="object-cover"
          />
        )}
        <div
          className={twMerge(
            'flex min-w-0 flex-col gap-6 px-6',
            isImageText ? 'relative pt-4 pb-6' : 'absolute inset-0 py-8',
          )}
        >
          {alignment === 'justify-end' && icon}
          <div
            className={twMerge(
              `flex min-w-0 flex-col ${alignment}`,
              icon ? 'shrink-0' : 'flex-1',
            )}
          >
            {item.title && (
              <Blocks
                value={item.title}
                as={isImageText ? 'p' : undefined}
                group={isImageText ? 'heading' : 'paragraph'}
                variant={isImageText ? 'h5' : 'simple'}
                blockClassName={twMerge(
                  isImageText ? 'text-start' : 'text-md text-center',
                  icon && !item.useWhite && 'text-slate-80 dark:text-slate-80',
                )}
              />
            )}
            {item.ingress && item.ingress.length > 0 && (
              <Blocks
                value={item.ingress}
                variant="ingress"
                className={twMerge(
                  item.title && 'mt-2',
                  isImageText &&
                    'text-start **:text-sm [&_ul]:my-0 [&_ul]:pl-2 [&_ul_li:not(:first-child)]:mt-1 [&_ul_li:not(:last-child)]:mb-1 [&_ul_p]:my-0',
                )}
                blockClassName={twMerge(
                  isImageText ? 'text-start text-sm' : 'text-center',
                  icon && !item.useWhite && 'text-slate-80 dark:text-slate-80',
                )}
              />
            )}
          </div>
          {alignment !== 'justify-end' && icon}
        </div>
      </div>
      {item.caption && item.caption.length > 0 && (
        <figcaption className="text-body-md pt-3">
          <Blocks
            value={item.caption}
            group="paragraph"
            variant="small"
            blockClassName="text-start"
          />
        </figcaption>
      )}
    </figure>
  );
};
