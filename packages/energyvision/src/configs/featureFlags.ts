import type { DatasetsKeys } from './satelliteConfig';

/**
 * Feature flags are used on a dataset-basis instead of per
 * environment basis. To add a feature to a specifc dataset,
 * simply add the dataset name to the feature array.
 */
const GLOBAL_PROD = ['global', 'secret', 'global-test'];
const GLOBAL_DEV = ['global-development', 'global-test'];
const SATELLITES = [
  'argentina',
  'brazil',
  'celticsea',
  'equinorfunds',
  'germany',
  'japan',
  'poland',
  'storage',
  'sponsorship',
  'stemgapet',
];
const NEWS = [
  ...GLOBAL_DEV,
  ...GLOBAL_PROD,
  'japan',
  'poland',
  'brazil',
  'germany',
  'celticsea',
];
const ARCHIVED_NEWS = [...GLOBAL_PROD, ...GLOBAL_DEV];
const NEWS_SUBSCRIPTION = [...GLOBAL_PROD, ...GLOBAL_DEV];
/* Studio action that re-triggers the newsletter for an already published news article */
const NEWSLETTER_RESEND = ['global', 'global-development'];
const MAGAZINE_SUBSCRIPTION = [...GLOBAL_DEV, ...GLOBAL_PROD];
const NEWSROOM = [...GLOBAL_PROD, ...GLOBAL_DEV];
const LOCAL_NEWS = [...GLOBAL_PROD, ...GLOBAL_DEV];
const SEARCH = [...GLOBAL_PROD, ...GLOBAL_DEV];
const EVENT = [...GLOBAL_PROD, ...GLOBAL_DEV, 'stemgapet'];

const SUBSCRIBE_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV];
const CAREERS_CONTACT_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV];
const CONTACT_EQUINOR_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV];
const ORDER_REPORT_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV];
const CAREER_FAIR_AND_VISITS_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV, 'brazil'];
const PENSION_FORM = [...GLOBAL_PROD, ...GLOBAL_DEV];

const FANCY_MENU = [...GLOBAL_PROD, ...GLOBAL_DEV];
const MAGAZINE = [...GLOBAL_PROD, ...GLOBAL_DEV, 'stemgapet'];
/* Allows same slug for different languages */
const SAME_SLUG = [...GLOBAL_DEV, 'japan'];
const CAMPAIGN = [...GLOBAL_PROD, ...GLOBAL_DEV];

const PEOPLE = [...GLOBAL_PROD, ...GLOBAL_DEV];
const ADVANCED_HIGHLIGHTER = ['stemgapet', 'global-development', 'sponsorship'];
const UPDATE_STATEMENT_NEWS_FEATURE = [...GLOBAL_PROD, ...GLOBAL_DEV];

/**
 * @param {string} dataset
 */
export const FeatureFlags = (dataset: DatasetsKeys) => ({
  HAS_NEWS: NEWS.includes(dataset),
  HAS_NEWSROOM: NEWSROOM.includes(dataset),
  HAS_ARCHIVED_NEWS: ARCHIVED_NEWS.includes(dataset),
  HAS_NEWS_SUBSCRIPTION: NEWS_SUBSCRIPTION.includes(dataset),
  HAS_NEWSLETTER_RESEND: NEWSLETTER_RESEND.includes(dataset),
  HAS_MAGAZINE_SUBSCRIPTION: MAGAZINE_SUBSCRIPTION.includes(dataset),
  HAS_LOCAL_NEWS: LOCAL_NEWS.includes(dataset),
  HAS_SEARCH: SEARCH.includes(dataset),
  HAS_EVENT: EVENT.includes(dataset),
  HAS_FORMS:
    CAREERS_CONTACT_FORM.includes(dataset) ||
    CAREER_FAIR_AND_VISITS_FORM.includes(dataset) ||
    CONTACT_EQUINOR_FORM.includes(dataset) ||
    ORDER_REPORT_FORM.includes(dataset) ||
    SUBSCRIBE_FORM.includes(dataset) ||
    PENSION_FORM.includes(dataset),

  HAS_SUBSCRIBE_FORM: SUBSCRIBE_FORM.includes(dataset),
  HAS_CAREERS_CONTACT_FORM: CAREERS_CONTACT_FORM.includes(dataset),
  HAS_CAREER_FAIR_AND_VISITS_FORM:
    CAREER_FAIR_AND_VISITS_FORM.includes(dataset),
  HAS_ORDER_REPORT_FORM: ORDER_REPORT_FORM.includes(dataset),
  HAS_CONTACT_EQUINOR_FORM: CONTACT_EQUINOR_FORM.includes(dataset),
  HAS_PENSION_FORM: PENSION_FORM.includes(dataset),

  HAS_FANCY_MENU: FANCY_MENU.includes(dataset),
  HAS_MAGAZINE: MAGAZINE.includes(dataset),
  HAS_SAME_SLUG: SAME_SLUG.includes(dataset),
  IS_GLOBAL_PROD: GLOBAL_PROD.includes(dataset),
  IS_DEV: GLOBAL_DEV.includes(dataset),
  IS_SATELLITE: SATELLITES.includes(dataset),
  HAS_CAMPAIGN_BLOCKS: CAMPAIGN.includes(dataset),
  HAS_PEOPLE: PEOPLE.includes(dataset),
  HAS_ADVANCED_HIGHLIGHTER: ADVANCED_HIGHLIGHTER.includes(dataset),
  HAS_UPDATE_STATEMENT_NEWS_FEATURE:
    UPDATE_STATEMENT_NEWS_FEATURE.includes(dataset),
});
