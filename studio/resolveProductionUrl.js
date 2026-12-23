//import { defaultLanguage } from './languages'

import { resolvePreviewUrl } from './presentation/resolvePreviewUrl';
import { dataset } from './sanity.client';

//import { getLocaleFromName } from './src/lib/localization'

// Any random string, must match SANITY_PREVIEW_SECRET in the Next.js .env.local file
//const previewSecret = import.meta.env.SANITY_STUDIO_PREVIEW_SECRET

export const baseUrl = resolvePreviewUrl(window.location.origin, dataset);

/*export default async function resolveProductionUrl(doc) {
  const previewUrl = new URL(await baseUrl)

  previewUrl.pathname = '/api/preview'
  previewUrl.searchParams.append('type', doc?._type)
  previewUrl.searchParams.append(
    'locale',
    getLocaleFromName(doc?.lang) || defaultLanguage.locale,
  )
  if (doc?.slug?.current) {
    previewUrl.searchParams.append('slug', doc?.slug?.current)
  } else if (doc?._id) {
    const publishedId = getPublishedId(doc._id)
    previewUrl.searchParams.append('id', publishedId)
  } else {
    // @TODO Handle this case better
    // Should only happen if the publisher tries to preview before they start to type
    console.warn('The content needs an id before it can be previewed')
    previewUrl.searchParams.append('slug', '/')
  }
  previewUrl.searchParams.append('secret', previewSecret)

  // console.log('Preview url', previewUrl.toString())
  return previewUrl.toString()
}*/
