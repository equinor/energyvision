import { getImageProps } from 'next/image';
import { twMerge } from '@/lib/twMerge/twMerge';
import { resolveImage } from '@/sanity/lib/utils';
import { FigureCaption } from '../FigureCaption/FigureCaption';
import {
  type GridType,
  getFullScreenSizes,
  getPxLgSizes,
  getPxSmSizes,
  getSmallerThanPxLgSizes,
  type ImageProps,
  mapSanityImageRatio,
} from './imageUtilities';

const getSizes = (paddingGrid?: GridType) => {
  let desktopSizes: string;
  switch (paddingGrid) {
    case 'sm':
    case 'md':
      desktopSizes = getPxSmSizes();
      break;
    case 'xs':
      desktopSizes = getSmallerThanPxLgSizes();
      break;
    case 'full':
      desktopSizes = getFullScreenSizes();
      break;
    default:
      desktopSizes = getPxLgSizes();
  }
  return `(max-width: 799px) 100vw, ${desktopSizes}`;
};

/**
 * Use Image to render <figure> element with caption/attribution or simple <img> element with alt
 *
 * @example
 * <Image image={image} grid="full" aspectRatio="10:3" />
 */
export const Image = ({
  image,
  wrapperVariant = 'simple',
  grid = 'lg',
  aspectRatio = '16:9',
  customWidth,
  customHeight,
  fill,
  className = '',
  imageClassName = '',
  figureClassName = '',
  useFitMax = false,
  useContain = false,
  loading,
  fetchPriority,
  sizes: sizesOverride,
  caption,
  attribution,
  figCaptionClassName = '',
  keepRatioOnMobile = false,
}: ImageProps) => {
  if (!image?.asset) return null;

  const { url, width, height } = resolveImage({
    image,
    grid,
    aspectRatio: mapSanityImageRatio(aspectRatio),
    useFitMax,
    useContain,
    customWidth,
    customHeight,
    keepRatioOnMobile,
  });
  const desktopImage = keepRatioOnMobile
    ? undefined
    : resolveImage({
        image,
        grid,
        aspectRatio: mapSanityImageRatio(aspectRatio),
        useFitMax,
        useContain,
        customWidth,
        customHeight,
        isLargerDisplays: true,
        keepRatioOnMobile,
      });

  let altText = '';
  if ('alt' in image && image?.alt) {
    altText = image.alt;
  }

  const sizes = sizesOverride ?? getSizes(grid);
  const desktopSrcSet = desktopImage?.url
    ? (getImageProps({
        src: desktopImage.url,
        alt: altText,
        sizes,
        ...(fill
          ? { fill: true }
          : { width: desktopImage.width, height: desktopImage.height }),
      }).props.srcSet ?? desktopImage.url)
    : undefined;

  const imageProps = url
    ? getImageProps({
        ...(fill ? { fill: true } : { width, height }),
        src: url,
        loading,
        fetchPriority,
        sizes,
        alt: altText,
        className: twMerge(
          `${fill ? 'object-cover' : 'flex h-full w-full'}`,
          imageClassName,
        ),
      }).props
    : undefined;
  const nextImage = imageProps ? (
    // biome-ignore lint/performance/noImgElement: getImageProps supplies optimized Next.js image attributes.
    <img {...imageProps} alt={altText} />
  ) : null;

  const responsiveImage = desktopSrcSet ? (
    <picture className="contents">
      <source
        media="(min-width: 800px)"
        srcSet={desktopSrcSet}
        sizes={sizes}
        width={fill ? undefined : desktopImage?.width}
        height={fill ? undefined : desktopImage?.height}
      />
      {nextImage}
    </picture>
  ) : (
    nextImage
  );

  const imageElement =
    wrapperVariant === 'simple' ? (
      <div
        className={twMerge(
          `relative h-full max-h-full w-full max-w-full`,
          className,
        )}
      >
        {responsiveImage}
      </div>
    ) : (
      responsiveImage
    );

  return caption || attribution ? (
    <figure className={twMerge(``, figureClassName)}>
      {imageElement}
      <FigureCaption
        className={figCaptionClassName}
        withLayoutPx
        caption={caption}
        attribution={attribution}
      />
    </figure>
  ) : (
    imageElement
  );
};
