import { magazineSlug } from '@energyvision/shared/satelliteConfig';
import { bookmarks } from '@equinor/eds-icons';
import { toPlainText } from '@portabletext/react';
import slugify from '@sindresorhus/slugify';
import type {
  ArrayOfObjectsInputProps,
  PortableTextBlock,
  Rule,
  SanityDocument,
} from 'sanity';
import { formatDate } from '@/helpers/formatDate';
import blocksToText from '../../helpers/blocksToText';
import { EdsIcon } from '../../icons';
import { defaultLanguage } from '../../languages';
import { Flags } from '../../src/lib/datasetHelpers';
import { MagazinePublicationDateInfo } from '../components/Details/MagazinePublicationDateInfo';
import { SlugInfo } from '../components/Details/SlugInfo';
import SlugInput from '../components/SlugInput';
import { defaultColors } from '../defaultColors';
import { configureBlockContent } from '../editors/blockContentType';
import { withSlugValidation } from '../validations/validateSlug';
import sharedHeaderFields from './header/sharedHeaderFields';
import { lang } from './langField';
import { excludeFromSearch } from './news/sharedNewsFields';

const ingressBlockContentType = configureBlockContent({
  h2: false,
  h3: false,
  h4: false,
  internalLink: false,
  externalLink: false,
  attachment: false,
  lists: false,
});

export default {
  type: 'document',
  name: 'magazine',
  title: 'Magazine page',
  icon: () => EdsIcon(bookmarks),
  fieldsets: [
    {
      title: 'SEO & meta',
      options: {
        collapsible: true,
        collapsed: true,
      },
      name: 'other',
    },
    {
      title: 'Hero configuration',
      options: {
        collapsible: true,
        collapsed: true,
      },
      name: 'hero',
    },
    {
      title: 'Slug',
      name: 'slug',
      options: {
        collapsible: true,
        collapsed: false,
      },
    },
    {
      title: 'Tags',
      name: 'tagFieldset',
      options: {
        collapsible: true,
        collapsed: false,
      },
    },
  ],
  fields: [
    lang,
    ...sharedHeaderFields,
    {
      name: 'publicationDateInfo',
      title: 'Publication date information',
      type: 'string',
      readOnly: true,
      components: {
        field: MagazinePublicationDateInfo,
      },
    },
    {
      // Set automatically in the custom action "ConfirmPublishWithi18n"
      title: 'Date and time of when the document was first published at',
      name: 'firstPublishedAt',
      type: 'datetime',
      readOnly: true,
      hidden: true,
      options: { documentInternationalization: { exclude: true } },
    },
    {
      title: 'Date and time of when the document was last updated at',
      name: 'lastModifiedAt',
      type: 'datetime',
      readOnly: true,
      hidden: true,
      options: { documentInternationalization: { exclude: true } },
    },

    {
      title: 'Magazine tags',
      name: 'magazineTags',
      type: 'array',
      description: 'Add tags to describe the content of this magazine article',
      of: [
        {
          type: 'reference',
          to: [{ type: 'magazineTag' }],
          options: { disableNew: true },
        },
      ],
      fieldset: 'tagFieldset',
    },
    {
      name: 'ingress',
      title: 'Description',
      description: 'Shown in newsletters and promotions',
      type: 'array',
      of: [ingressBlockContentType],
      options: { maxLength: 400 },
      validation: (Rule: Rule) =>
        Rule.required().custom<PortableTextBlock[]>((value, context) => {
          const { maxLength } = (context.type?.options ?? {}) as {
            maxLength?: number;
          };
          if (!value || !maxLength) return true;
          const length = toPlainText(value).length;
          return (
            length <= maxLength ||
            `Must be at most ${maxLength} characters (currently ${length})`
          );
        }),
    },
    Flags.HAS_MAGAZINE_SUBSCRIPTION && {
      title: 'Send to subscribers',
      name: 'shouldDistributeMagazine',
      description:
        'Activate (change to green) to send to subscribers when you publish the magazine article.',
      type: 'boolean',
      initialValue: false,
    },
    {
      name: 'slugInfo',
      title: 'About slugs',
      type: 'string',
      fieldset: 'slug',
      readOnly: true,
      components: {
        field: SlugInfo,
      },
    },
    {
      name: 'magazineSlug',
      title: 'Magazine slug',
      type: 'string',
      fieldset: 'slug',
      placeholder: 'For example "Experienced professionals"',
      description:
        'The unique part of the URL. For example, use the page title.',
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      fieldset: 'slug',
      components: {
        input: SlugInput,
      },
      options: withSlugValidation({
        source: (doc: SanityDocument) => {
          const translatedMagazine = doc.lang
            ? magazineSlug[doc.lang as string]
            : magazineSlug[defaultLanguage.iso];
          return doc.magazineSlug
            ? `/${translatedMagazine}/${slugify(doc.magazineSlug as string)}`
            : '';
        },
        slugify: (value: string) => value,
      }),
      validation: (Rule: Rule) => Rule.required(),
    },
    {
      title: 'Meta information',
      name: 'seo',
      type: 'titleAndMeta',
      fieldset: 'other',
    },
    ...(excludeFromSearch ? [{ ...excludeFromSearch, fieldset: 'other' }] : []),
    {
      title: 'Open Graph Image',
      name: 'openGraphImage',
      type: 'imageWithAlt',
      description:
        'You can override the hero image as the SoMe image by uploading another image here.',
      fieldset: 'other',
    },
    {
      name: 'content',
      type: 'array',
      title: 'Page sections',
      of: [
        { type: 'textBlock' },
        { type: 'teaser' },
        { type: 'textTeaser' },
        { type: 'statCallout' },
        { type: 'fullWidthImage' },
        { type: 'fullWidthVideo' },
        { type: 'figure' },
        { type: 'textWithIconArray' },
        { type: 'pullQuote', initialValue: { background: defaultColors[0] } },
        { type: 'accordion' },
        { type: 'promoTileArray' },
        { type: 'promotion' },
        { type: 'promotionsV2' },
        { type: 'iframe' },
        { type: 'imageCarousel' },
        { type: 'iframeCarousel' },
        { type: 'videoPlayer' },
        { type: 'embeddedVideoList' },
        { type: 'anchorLink' },
        { type: 'tabs' },
      ],
      components: {
        input: (props: ArrayOfObjectsInputProps) =>
          props.renderDefault({
            ...props,
            schemaType: {
              ...props.schemaType,
              of: props.schemaType.of.filter(
                (member) =>
                  member.name !== 'promoTileArray' &&
                  member.name !== 'promotion',
              ),
            },
          }),
      },
    },
    {
      title: 'Hide footer component',
      description:
        'Toggle this to hide the shared magazine footer component on this article',
      type: 'boolean',
      name: 'hideFooterComponent',
      initialValue: false,
    },
  ].filter((e) => e),
  orderings: [
    {
      title: 'Title ',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      media: 'heroFigure.image',
      updated: '_updatedAt',
    },
    prepare(selection: Record<string, any>) {
      const { title, media, updated } = selection;
      const plainTitle = title ? blocksToText(title) : '';

      return {
        title: plainTitle,
        subtitle: `Updated ${formatDate(updated)}`,
        media,
      };
    },
  },
};
