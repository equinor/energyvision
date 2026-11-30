'use client';

import type { PortableTextBlock } from '@portabletext/types';
import { JsonLdScript } from 'next-seo';
import { forwardRef, useEffect, useState } from 'react';
import { FaLinkedin } from 'react-icons/fa';
import { twMerge } from 'tailwind-merge';
import { Image } from '@/core/Image/Image';
import type { Image as ImageType } from '@/core/Image/imageUtilities';
import { BaseLink } from '@/core/Link/BaseLink';
import { ModalPromotion } from '@/core/Promotion/ModalPromotion';
import { Typography } from '@/core/Typography';
import { distributeIntoRows } from '@/lib/helpers/distributeIntoRows';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import Blocks from '@/portableText/Blocks';
import { urlForImage } from '@/sanity/lib/utils';
import CallToActions from '@/sections/CallToActions';
import {
  type ColorKeys,
  colorKeyToUtilityMap,
} from '@/styles/colorKeyToUtilityMap';
import type { LinkData } from '@/types';

export type PersonListItem = {
  id: string;
  highlighted?: boolean;
  person: {
    name: string;
    title?: string;
    linkedinProfileUrl?: string;
    image?: ImageType;
    bio?: PortableTextBlock[];
    callToActions?: LinkData[];
    slug?: string;
  };
};

export type PersonListData = {
  id: string;
  type: 'personList';
  title?: PortableTextBlock[];
  hideTitle?: boolean;
  ingress?: PortableTextBlock[];
  gridColumns?: '2' | '3' | '4' | null;
  items?: PersonListItem[] | null;
  designOptions?: {
    background?: {
      backgroundUtility?: ColorKeys;
    };
    foreground?: ColorKeys;
  };
};

type PersonListProps = {
  data: PersonListData;
  anchor?: string;
  className?: string;
};

const PersonSocialLinks = ({
  person,
}: {
  person: PersonListItem['person'];
}) => {
  const socialLinks = person.linkedinProfileUrl
    ? [
        {
          id: 'linkedin',
          href: person.linkedinProfileUrl,
          label: `${person.name} on LinkedIn`,
          icon: FaLinkedin,
        },
      ]
    : [];

  if (socialLinks.length === 0) return null;

  return (
    <ul className="m-0 flex list-none gap-3 p-0">
      {socialLinks.map(({ id, href, label, icon: SocialIcon }) => (
        <li key={id}>
          <BaseLink
            href={href}
            type="externalUrl"
            className="focus-visible:envis-outline dark:focus-visible:envis-outline-invert inline-flex rounded-full border border-grey-20 p-2 text-slate-80 hover:bg-grey-20 hover:text-north-sea-100"
          >
            <SocialIcon className="h-6 w-6" aria-hidden="true" />
            <span className="sr-only">{label}</span>
          </BaseLink>
        </li>
      ))}
    </ul>
  );
};

const buildPersonListJsonLd = (items: PersonListItem[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  numberOfItems: items.length,
  itemListElement: items.map(({ person }, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    item: {
      '@type': 'Person',
      name: person.name,
      ...(person.title && { jobTitle: person.title }),
      ...(person.image && {
        image: urlForImage(person.image)?.toString(),
      }),
    },
  })),
});

const PersonList = forwardRef<HTMLDivElement, PersonListProps>(
  function PersonList({ anchor, data, className }, ref) {
    const backgroundUtility = data.designOptions?.background?.backgroundUtility;
    const foreground = data.designOptions?.foreground;
    const items = data.items ?? [];
    const isSmallScreen = useMediaQuery('(min-width: 640px)');
    const isLargeScreen = useMediaQuery('(min-width: 1024px)');

    // Read the deep-link after hydration instead of useSearchParams, which would postpone
    // this subtree during prerender and force a resume/replay on every request.
    // ModalPromotion updates the URL with pushState, so also follow Back/Forward navigation.
    const [activePersonId, setActivePersonId] = useState<string | null>(null);
    useEffect(() => {
      const syncActivePerson = () =>
        setActivePersonId(
          new URLSearchParams(window.location.search).get('person'),
        );
      syncActivePerson();
      window.addEventListener('popstate', syncActivePerson);
      return () => window.removeEventListener('popstate', syncActivePerson);
    }, []);

    return (
      <>
        <JsonLdScript
          data={buildPersonListJsonLd(items)}
          scriptKey={`person-list-jsonld-${data.id}`}
        />
        <section
          ref={ref}
          id={anchor}
          className={twMerge(
            'w-full',
            backgroundUtility &&
              colorKeyToUtilityMap[backgroundUtility]?.background,
            className,
          )}
        >
          <div className="mx-auto w-full max-w-content">
            {(data?.title || data?.ingress) && (
              <div className="px-layout-sm pb-8 lg:px-layout-lg">
                {data.title && (
                  <Blocks
                    variant="h2"
                    value={data.title}
                    className={twMerge(data?.hideTitle && 'sr-only')}
                  />
                )}
                {data.ingress && (
                  <Blocks
                    variant="ingress"
                    value={data.ingress}
                    blockClassName="line-clamp-none"
                  />
                )}
              </div>
            )}

            {(() => {
              const validItems = items.filter((item) => item.person);
              const highlighted = validItems.find((item) => item.highlighted);
              const rest = validItems.filter((item) => !item.highlighted);
              const columns = data.gridColumns ?? '3';
              const maxColumns =
                isSmallScreen === false
                  ? 1
                  : isLargeScreen === false && isSmallScreen === true
                    ? 2
                    : Number(columns);
              const rows = distributeIntoRows(rest, maxColumns);
              const itemBasisClass = {
                '2': 'sm:basis-[calc(50%-0.75rem)]',
                '3': 'sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)]',
                '4': 'sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(25%-1.125rem)]',
              }[columns];

              const renderCard = (item: PersonListItem) => (
                <ModalPromotion
                  className="h-full min-w-0"
                  id={item.id}
                  title={item.person?.name}
                  image={item.person?.image}
                  ingress={item.person?.title}
                  background={foreground}
                  imageClassName=""
                  ingressClassName="lg:line-clamp-none"
                  modalTitle={item.person?.name}
                  initialOpen={!!activePersonId && item.id === activePersonId}
                  modalContent={
                    <div className="flex flex-col">
                      <div className="flex flex-col items-start gap-x-12 md:flex-row md:items-center">
                        {item.person?.image && (
                          <div className="w-3/5 shrink-0 md:w-[30%]">
                            <Image
                              image={item.person.image}
                              aspectRatio="1:1"
                              keepRatioOnMobile
                              imageClassName="rounded-full"
                              className="w-full"
                            />
                          </div>
                        )}
                        <div className="flex flex-col justify-center">
                          <Typography as="h2" variant="h3" className="md:mt-0">
                            {item.person?.name}
                          </Typography>
                          {item.person?.title && (
                            <Typography
                              variant="body"
                              className={
                                item.person?.linkedinProfileUrl && 'mb-1'
                              }
                            >
                              {item.person.title}
                            </Typography>
                          )}
                          <PersonSocialLinks person={item.person} />
                        </div>
                      </div>
                      {item.person?.bio && (
                        <div className="pt-8">
                          <Blocks value={item.person.bio} />
                        </div>
                      )}
                      {item.person?.callToActions && (
                        <CallToActions
                          callToActions={item.person.callToActions}
                        />
                      )}
                    </div>
                  }
                />
              );

              return (
                <div className="flex flex-col gap-6 px-layout-sm">
                  {highlighted && (
                    <ul className="m-0 grid list-none grid-cols-[minmax(min(18.75rem,100%),1fr)] justify-center p-0 md:grid-cols-[22rem]">
                      <li key={highlighted.id} className="flex">
                        {renderCard(highlighted)}
                      </li>
                    </ul>
                  )}
                  {rows.map((row) => (
                    <ul
                      key={row[0].id}
                      className="m-0 flex list-none flex-wrap justify-center gap-6 p-0"
                    >
                      {row.map((item) => (
                        <li
                          key={item.id}
                          className={twMerge('flex basis-full', itemBasisClass)}
                        >
                          {renderCard(item)}
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              );
            })()}
          </div>
        </section>
      </>
    );
  },
);

export default PersonList;
