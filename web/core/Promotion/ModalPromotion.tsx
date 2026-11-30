'use client';

import { add_circle_filled, add_circle_outlined } from '@equinor/eds-icons';
import type { PortableTextBlock } from '@portabletext/types';
import { useTranslations } from 'next-intl';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Image } from '@/core/Image/Image';
import type { Image as ImageType } from '@/core/Image/imageUtilities';
import { Typography } from '@/core/Typography';
import { TransformableIcon } from '@/icons/TransformableIcon';
import { Modal } from '@/sections/Modal';
import {
  type ColorKeys,
  colorKeyToUtilityMap,
} from '@/styles/colorKeyToUtilityMap';
import { LogoPrimary } from '../Logo/Logo';

export type ModalPromotionProps = {
  background?: ColorKeys;
  id: string;
  image?: ImageType;
  title: string | PortableTextBlock[];
  ingress?: string | PortableTextBlock[];
  /** h2 or h3 if section title in parent block component */
  hasSectionTitle?: boolean;
  modalTitle?: string;
  modalContent?: React.ReactNode;
  initialOpen?: boolean;
  className?: string;
  imageClassName?: string;
  ingressClassName?: string;
};

const getPlainText = (text: string | PortableTextBlock[] | undefined) => {
  if (typeof text === 'undefined') return text;

  return Array.isArray(text)
    ? text
        .map((block) => block.children.map((span) => span.text).join(''))
        .join('\n')
        .replace(/\n/g, ' ')
    : text;
};

export const ModalPromotion = forwardRef<HTMLDivElement, ModalPromotionProps>(
  function ModalPromotion(
    {
      background,
      id,
      title,
      ingress,
      image,
      className = '',
      hasSectionTitle = false,
      modalTitle,
      modalContent,
      initialOpen = false,
      imageClassName,
      ingressClassName,
    },
    ref,
  ) {
    const intl = useTranslations();
    const [isModalOpen, setIsModalOpen] = useState(initialOpen);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const shouldRestoreFocus = useRef(false);
    const plainText = getPlainText(title);
    const plainIngress = getPlainText(ingress);

    useEffect(() => {
      setIsModalOpen(initialOpen);
    }, [initialOpen]);

    useEffect(() => {
      if (!isModalOpen && shouldRestoreFocus.current) {
        triggerRef.current?.focus();
        shouldRestoreFocus.current = false;
      }
    }, [isModalOpen]);

    const handleOpenModal = (e: React.MouseEvent) => {
      e.preventDefault();
      const searchParams = new URLSearchParams();
      searchParams.set('person', id);
      window.history.pushState({}, '', `?${searchParams.toString()}`);
      setIsModalOpen(true);
    };

    const handleOnClose = () => {
      shouldRestoreFocus.current = true;
      setIsModalOpen(false);
      window.history.replaceState({}, '', window.location.pathname);
    };

    return (
      <>
        <div
          ref={ref}
          className={twMerge(
            `focus-within:envis-outline dark:focus-within:envis-outline-invert grid min-h-75 w-full min-w-75 max-w-full grid-cols-1 grid-rows-[minmax(42%,266.667px)_1fr] overflow-hidden rounded-card md:grid-rows-[minmax(31%,200px)_1fr]`,
            colorKeyToUtilityMap[background ?? 'gray-20']?.background,
            className,
          )}
        >
          {image ? (
            <Image
              grid="xs"
              image={image}
              fill
              className={twMerge('', imageClassName)}
              imageClassName="rounded-t-card"
            />
          ) : (
            <div className="flex aspect-video h-full w-full items-center justify-center rounded-t-card bg-autumn-storm-60">
              <LogoPrimary className="h-auto w-[20%] text-white-100" />
            </div>
          )}
          <button
            ref={triggerRef}
            type="button"
            onClick={handleOpenModal}
            aria-haspopup="dialog"
            aria-expanded={isModalOpen}
            className="group/btn relative flex w-full cursor-pointer flex-col items-start text-start transition-colors hover:bg-black-100/[2.5%] focus-visible:bg-black-100/[2.5%] focus-visible:outline-none motion-reduce:transition-none"
          >
            <div className="flex w-full grow flex-col items-start justify-start ps-10 pe-10 pt-6 pb-12">
              <div className="flex h-fit flex-col justify-start">
                {plainText && (
                  <Typography
                    as={hasSectionTitle ? 'h3' : 'h2'}
                    variant={ingress ? 'h5' : 'h6'}
                    className="leading-tight group-hover/btn:underline"
                  >
                    {plainText}
                  </Typography>
                )}
                {plainIngress && (
                  <Typography
                    group="card"
                    variant="ingress"
                    className={twMerge(
                      'block lg:line-clamp-5',
                      ingressClassName,
                    )}
                  >
                    {plainIngress}
                  </Typography>
                )}
              </div>
            </div>

            <span className="absolute inset-e-6.5 bottom-5 p-1" aria-hidden>
              <TransformableIcon
                iconData={add_circle_outlined}
                className="h-6 w-6 group-hover/btn:hidden"
              />
              <TransformableIcon
                iconData={add_circle_filled}
                className="hidden h-6 w-6 group-hover/btn:block"
              />
            </span>
            <span className="sr-only">{intl('read_more_about')}</span>
          </button>
        </div>
        {isModalOpen && (
          <Modal
            isOpen={isModalOpen}
            onClose={handleOnClose}
            title={modalTitle || plainText || 'Details'}
          >
            {modalContent}
          </Modal>
        )}
      </>
    );
  },
);

export default ModalPromotion;
