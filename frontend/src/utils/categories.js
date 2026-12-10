/** Event categories accepted by the API, in the order shown in menus. */
export const CATEGORIES = [
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'festival', label: 'Festival' },
  { value: 'other', label: 'Other' },
];

/*
 * Full class names are written out (not built from strings) so Tailwind can find them.
 * `strip` is the gradient bar on top of an event card; `badge` is the category pill.
 */
const STYLES = {
  concert: {
    strip: 'bg-linear-to-r from-cat-concert-from to-cat-concert-to',
    badge: 'bg-cat-concert-bg text-cat-concert-text',
  },
  conference: {
    strip: 'bg-linear-to-r from-cat-conference-from to-cat-conference-to',
    badge: 'bg-cat-conference-bg text-cat-conference-text',
  },
  sports: {
    strip: 'bg-linear-to-r from-cat-sports-from to-cat-sports-to',
    badge: 'bg-cat-sports-bg text-cat-sports-text',
  },
  theatre: {
    strip: 'bg-linear-to-r from-cat-theatre-from to-cat-theatre-to',
    badge: 'bg-cat-theatre-bg text-cat-theatre-text',
  },
  comedy: {
    strip: 'bg-linear-to-r from-cat-comedy-from to-cat-comedy-to',
    badge: 'bg-cat-comedy-bg text-cat-comedy-text',
  },
  festival: {
    strip: 'bg-linear-to-r from-cat-festival-from to-cat-festival-to',
    badge: 'bg-cat-festival-bg text-cat-festival-text',
  },
  other: {
    strip: 'bg-linear-to-r from-cat-other-from to-cat-other-to',
    badge: 'bg-cat-other-bg text-cat-other-text',
  },
};

export function categoryStyle(category) {
  return STYLES[category] ?? STYLES.other;
}

export function categoryLabel(category) {
  return CATEGORIES.find((item) => item.value === category)?.label ?? 'Other';
}
