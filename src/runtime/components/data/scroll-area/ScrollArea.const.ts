/** Revision numbers for ordinary lists and the large dataset demo. */
export const SCROLL_AREA_ITEMS = Array.from({ length: 10000 }, (_, index) => index + 1)

/** Vary card height without images or network requests. */
export const SCROLL_AREA_NOTES = [
    'Published the latest catalog.',
    'Updated the search index and switched traffic to the Frankfurt cluster.',
    'Restored the previous release.',
    'Rolled out the dashboard to preview environments. Production traffic stays on the previous build until review.',
    'Rebuilt the image cache for all regions.',
]
