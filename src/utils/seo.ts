export const SITE_ORIGIN = 'https://quilo-4-hack2skill.vercel.app';

export type PageId = 'tutor' | 'guide' | 'how-it-works';

export interface RouteSeoMetadata {
  path: '/' | '/guide' | '/how-it-works';
  title: string;
  description: string;
}

export const ROUTE_SEO: Record<PageId, RouteSeoMetadata> = {
  tutor: {
    path: '/',
    title: "QUILO — Teach, Don't Tell | Interactive Binary Search AI Tutor",
    description:
      'Master Binary Search step by step with QUILO, a Socratic AI learning companion featuring 6 Concept Card drills, progressive hints, a 3D pointer scratchpad, and instant feedback.',
  },
  guide: {
    path: '/guide',
    title: 'Binary Search Concept Guide & Rubric — QUILO AI Tutor',
    description:
      'Review the Binary Search formula, mid-index calculation, evaluation checkpoints, understanding rubric, and interactive sample traces on QUILO.',
  },
  'how-it-works': {
    path: '/how-it-works',
    title: 'How QUILO Works — 3-Turn Socratic Flow, Limits & Privacy',
    description:
      'Explore how QUILO enforces 3-turn Socratic Binary Search tutoring, progressive hinting, leak guards, and zero-persistence privacy.',
  },
};

export interface ResolvedRoute {
  page: PageId;
  isKnownRoute: boolean;
}

export function resolveRouteFromPathname(pathname: string): ResolvedRoute {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/guide') {
    return { page: 'guide', isKnownRoute: true };
  }
  if (normalized === '/how-it-works') {
    return { page: 'how-it-works', isKnownRoute: true };
  }
  if (normalized === '/') {
    return { page: 'tutor', isKnownRoute: true };
  }
  return { page: 'tutor', isKnownRoute: false };
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  const selector = `meta[${attrName}="${attrValue}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeo(page: PageId, isKnownRoute = true): void {
  if (typeof document === 'undefined') return;

  const meta = ROUTE_SEO[page];
  const canonicalUrl = `${SITE_ORIGIN}${meta.path}`;
  const robotsValue = isKnownRoute
    ? 'index, follow, max-image-preview:large'
    : 'noindex, follow';

  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', robotsValue);
  upsertCanonicalLink(canonicalUrl);

  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);

  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
}
