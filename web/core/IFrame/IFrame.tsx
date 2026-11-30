'use client';
import type { PortableTextBlock } from '@portabletext/types';
//TODO check this
// eslint-disable-next-line import/no-unresolved
import { useIsPresentationTool } from 'next-sanity/hooks';
import {
  forwardRef,
  type HTMLAttributes,
  useEffect,
  useId,
  useState,
} from 'react';
import { twMerge } from 'tailwind-merge';
import { dataset } from '@/languageConfig';
import Transcript from '@/sections/Transcript/Transcript';
import { iframeSrcList } from '@/securityHeaders';
import useConsent from '../../lib/hooks/useConsent';
import useConsentState from '../../lib/hooks/useConsentState';
import Blocks from '../../portableText/Blocks';
import type { CookieType } from '../../types';
import { LogoPrimary } from '../Logo/Logo';
import { Typography } from '../Typography';
import RequestConsentContainer from './RequestConsentContainer';

const aspectRatioClasses: Record<string, string> = {
  '16:9': 'aspect-video',
  '9:16': 'aspect-[9/16]',
  '4:3': 'aspect-4/3',
  '1:1': 'aspect-square',
};

const isIframeAllowedByCsp = (url: string) => {
  try {
    const parsedUrl = new URL(url);

    return iframeSrcList.some((source) => {
      if (!source) return false;

      if (source.includes('*')) {
        const parsedSource = new URL(source.replace('*.', 'placeholder.'));
        const wildcardDomain = parsedSource.hostname.replace(
          /^placeholder\./,
          '',
        );

        return (
          parsedUrl.protocol === parsedSource.protocol &&
          (parsedUrl.hostname === wildcardDomain ||
            parsedUrl.hostname.endsWith(`.${wildcardDomain}`))
        );
      }

      return parsedUrl.origin === new URL(source).origin;
    });
  } catch {
    return false;
  }
};

type IFrameProps = {
  frameTitle: string;
  url: string;
  cookiePolicy: CookieType[];
  height?: number;
  aspectRatio: string;
  /** Sets h3 if true, h2 if not */
  hasSectionTitle: boolean;
  /* Portabletext title
   * dont use if you have a section title above for iframe
   */
  title?: PortableTextBlock[];
  showTitleAbove?: boolean;
  /** For above section title connected to iframe
   * id to element
   * Ignored if title is sent in
   */
  labelledBy?: string;
  titleClassName?: string;
  description?: PortableTextBlock[];
  descriptionClassName?: string;
  transcript?: any;
} & HTMLAttributes<HTMLElement>;

export const IFrame = forwardRef<HTMLDivElement, IFrameProps>(function IFrame(
  {
    hasSectionTitle = true,
    title,
    showTitleAbove = false,
    frameTitle,
    url,
    cookiePolicy = ['none'],
    aspectRatio,
    height,
    className = '',
    titleClassName = '',
    descriptionClassName = '',
    labelledBy,
    description,
    transcript,
  },
  ref,
) {
  const isPresentationTool = useIsPresentationTool();
  const cookieConsent = useConsent(cookiePolicy);
  const [draftModeEnabled, setDraftModeEnabled] = useState(false);
  useEffect(() => {
    setDraftModeEnabled(document.cookie.includes('__prerender_bypass='));
  }, []);
  const isPreview =
    isPresentationTool || draftModeEnabled || dataset === 'global-development';
  const [consented, setConsented] = useState(() =>
    cookiePolicy.every((policy) => policy === 'none'),
  );
  const titleId = useId();
  const descriptionId = useId();
  const labelledById = title ? titleId : labelledBy;

  useEffect(() => {
    setConsented(cookieConsent ?? false);
  }, [cookieConsent]);

  useConsentState(
    cookiePolicy,
    () => {
      setConsented(true);
    },
    () => {
      setConsented(false);
    },
  );

  if (!url) return null;
  const isBlockedByCsp = !isIframeAllowedByCsp(url);
  const aspectRatioClass = aspectRatioClasses[aspectRatio] ?? 'aspect-video';

  const iframeElement = (
    <>
      {title && showTitleAbove && (
        <Blocks
          value={title}
          id={titleId}
          as="h3"
          className={twMerge('pb-8 text-xl', titleClassName)}
        />
      )}
      <div
        className={twMerge(
          'relative w-full overflow-hidden',
          !height && aspectRatioClass,
        )}
        {...(height && { style: { height: `${height}px` } })}
      >
        {isBlockedByCsp ? (
          <div
            className={twMerge(
              'dark absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-8 bg-autumn-storm-60 p-20',
            )}
          >
            <LogoPrimary className="h-auto w-[20%] text-white-100" />
            <Typography variant="h2" className="text-center">
              This embedded content cannot be displayed in your browser.
            </Typography>
          </div>
        ) : (
          <iframe
            className={twMerge(
              'block w-full border-0',
              aspectRatioClass,
              height && 'h-full',
            )}
            allowFullScreen
            loading="lazy"
            src={url}
            title={frameTitle}
            {...(!isPreview && {
              'data-cookieconsent': cookiePolicy,
            })}
            {...(labelledById !== '' && {
              'aria-labelledby': labelledById,
            })}
            {...(description && {
              'aria-describedby': descriptionId,
            })}
          />
        )}
      </div>
      {transcript && (
        <Transcript transcript={transcript} ariaTitle={frameTitle} />
      )}
      {title && !showTitleAbove && (
        <Blocks
          value={title}
          id={titleId}
          as="h3"
          className={twMerge(
            'pt-4 text-md',
            description ? 'pb-2' : '',
            titleClassName,
          )}
        />
      )}
      {description && (
        <Blocks
          value={description}
          id={descriptionId}
          variant="body"
          className={twMerge(
            'text-base',
            !title || (!title && !showTitleAbove) ? 'pt-4' : '',
            descriptionClassName,
          )}
        />
      )}
    </>
  );

  return (
    <div ref={ref} className={twMerge('h-min', className)}>
      {consented || isPreview ? (
        iframeElement
      ) : (
        <RequestConsentContainer
          hasSectionTitle={hasSectionTitle}
          cookiePolicy={cookiePolicy}
        />
      )}
    </div>
  );
});

export default IFrame;
