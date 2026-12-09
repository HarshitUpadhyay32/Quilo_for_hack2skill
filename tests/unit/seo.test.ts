import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyRouteSeo,
  resolveRouteFromPathname,
  ROUTE_SEO,
  SITE_ORIGIN,
} from '@src/utils/seo';

const ROOT = process.cwd();

describe('SEO artifacts and CSP compatibility', () => {
  it('configures complete SEO, Open Graph, Twitter, and JSON-LD tags without inline JS', () => {
    const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

    expect(html).toContain('<meta name="robots" content="index, follow, max-image-preview:large" />');
    expect(html).toContain('<meta\n      name="description"');
    expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}/" />`);
    expect(html).toContain('<link rel="manifest" href="/site.webmanifest" />');
    expect(html).toContain(`content="${SITE_ORIGIN}/og-image.jpg"`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(html).toContain('<noscript>');

    const ldJsonMatch = html.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(ldJsonMatch?.[1]).toBeDefined();
    const parsedLd = JSON.parse(ldJsonMatch?.[1] ?? '{}') as { '@graph'?: unknown[] };
    expect(Array.isArray(parsedLd['@graph'])).toBe(true);
    expect(parsedLd['@graph']?.length).toBeGreaterThanOrEqual(2);

    const scriptTags = [...html.matchAll(/<script\b([^>]*)>/gi)];
    for (const match of scriptTags) {
      const attrs = match[1] ?? '';
      const isExternalModule = /\bsrc="/i.test(attrs);
      const isJsonLd = /\btype="application\/ld\+json"/i.test(attrs);
      expect(isExternalModule || isJsonLd).toBe(true);
    }
  });

  it('provides valid robots.txt, sitemap.xml, site.webmanifest, and og-image.jpg', () => {
    const robots = fs.readFileSync(path.join(ROOT, 'public', 'robots.txt'), 'utf8');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain('Disallow: /api/');
    expect(robots).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);

    const sitemap = fs.readFileSync(path.join(ROOT, 'public', 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
    expect(sitemap).toContain(`<loc>${SITE_ORIGIN}/guide</loc>`);
    expect(sitemap).toContain(`<loc>${SITE_ORIGIN}/how-it-works</loc>`);
    expect(sitemap).not.toContain('/api/');

    const manifest = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'public', 'site.webmanifest'), 'utf8')
    ) as { short_name?: string; start_url?: string };
    expect(manifest.short_name).toBe('QUILO');
    expect(manifest.start_url).toBe('/');

    expect(fs.existsSync(path.join(ROOT, 'public', 'og-image.jpg'))).toBe(true);
  });

  it('excludes crawler files from SPA rewrites and marks /api/* noindex', () => {
    const vercel = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')) as {
      headers: Array<{ source: string; headers: Array<{ key: string; value: string }> }>;
      rewrites: Array<{ source: string; destination: string }>;
    };

    const rewriteSource = vercel.rewrites[0]?.source ?? '';
    expect(rewriteSource).toContain('robots');
    expect(rewriteSource).toContain('sitemap');
    expect(rewriteSource).toContain('site');

    const apiHeaders = vercel.headers.find((h) => h.source === '/api/(.*)')?.headers ?? [];
    expect(apiHeaders).toContainEqual({ key: 'X-Robots-Tag', value: 'noindex, nofollow' });
  });
});

describe('Route SEO resolver and dynamic head updater', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.title = '';
  });

  it('resolves known routes cleanly and flags unknown routes to prevent soft-404 indexing', () => {
    expect(resolveRouteFromPathname('/')).toEqual({ page: 'tutor', isKnownRoute: true });
    expect(resolveRouteFromPathname('/guide')).toEqual({ page: 'guide', isKnownRoute: true });
    expect(resolveRouteFromPathname('/guide/')).toEqual({ page: 'guide', isKnownRoute: true });
    expect(resolveRouteFromPathname('/HOW-IT-WORKS')).toEqual({
      page: 'how-it-works',
      isKnownRoute: true,
    });
    expect(resolveRouteFromPathname('/nonexistent-route')).toEqual({
      page: 'tutor',
      isKnownRoute: false,
    });
  });

  it('applies per-route title, description, canonical, and robots meta tags', () => {
    applyRouteSeo('guide', true);
    expect(document.title).toBe(ROUTE_SEO.guide.title);
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      ROUTE_SEO.guide.description
    );
    expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_ORIGIN}/guide`
    );
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'index, follow, max-image-preview:large'
    );

    applyRouteSeo('tutor', false);
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, follow'
    );
  });
});
