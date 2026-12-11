export type AppView = 'public' | 'services' | 'fleet' | 'enquiry' | 'contact' | 'admin';

export interface RouteSeoMeta {
  path: string;
  canonicalUrl: string;
  title: string;
  description: string;
  keywords: string;
  robots: string;
}

const SITE_ORIGIN = 'https://gcpowersolution.in';

export const ROUTE_SEO: Record<AppView, RouteSeoMeta> = {
  public: {
    path: '/',
    canonicalUrl: `${SITE_ORIGIN}/`,
    title: 'GC POWER SOLUTION — Diesel Generator Rental & Service',
    description:
      'Industrial Diesel Generator Rental (5 KVA to 500 KVA), Service, Repair & AMC support by GC POWER SOLUTION in Bangalore. Call 08310787170 for enquiries.',
    keywords:
      'Diesel Generator Service Bangalore, DG Set Service Bangalore, Generator Maintenance AMC, Industrial Generator Hire, GC Power Solution',
    robots: 'index, follow',
  },
  services: {
    path: '/services',
    canonicalUrl: `${SITE_ORIGIN}/services`,
    title: 'Diesel Generator Service, Repair & AMC Services in Bangalore | GC Power Solution',
    description:
      'Explore 5 KVA to 125 KVA diesel generator rental, B-check servicing, load testing, repair, and AMC packages in Bangalore by GC Power Solution. Call 08310787170.',
    keywords:
      'Diesel Generator Service Bangalore, DG Set B-Check Servicing, Generator Load Bank Testing, DG Overhauling Repair, Generator AMC Packages Bangalore, GC Power Solution',
    robots: 'index, follow',
  },
  fleet: {
    path: '/rental-fleet',
    canonicalUrl: `${SITE_ORIGIN}/rental-fleet`,
    title: 'Silent Diesel Generator Rental Fleet (5 KVA – 62.5 KVA) in Bangalore | GC Power Solution',
    description:
      'Browse ready-to-dispatch silent diesel generators from 5 KVA to 62.5 KVA for construction, commercial, and industrial hire in Bangalore. Call 08310787170.',
    keywords:
      'Industrial Generator Hire Bangalore, Silent DG Set Rental 5 KVA to 62.5 KVA, Commercial Generator Hire, Construction Power Backup Rental, GC Power Solution',
    robots: 'index, follow',
  },
  enquiry: {
    path: '/enquiry',
    canonicalUrl: `${SITE_ORIGIN}/enquiry`,
    title: 'Request DG Set Rental, Repair or AMC Quote in Bangalore | GC Power Solution',
    description:
      'Submit your diesel generator rental, emergency breakdown repair, spare parts, or AMC enquiry online with GC Power Solution Bangalore. Fast dispatch at 08310787170.',
    keywords:
      'Diesel Generator Enquiry Bangalore, DG Rental Quote, Generator Repair Booking, AMC Quotation Bangalore, Emergency DG Service Request, GC Power Solution',
    robots: 'index, follow',
  },
  contact: {
    path: '/contact',
    canonicalUrl: `${SITE_ORIGIN}/contact`,
    title: 'Contact GC Power Solution Bangalore | Kamakshipalya DG Service Center',
    description:
      'Contact GC Power Solution at 35/3, 2nd Cross Rd, Kamakshipalya, Bengaluru for 24/7 DG breakdown dispatch, generator rentals, and AMC support. Call 08310787170.',
    keywords:
      'GC Power Solution Contact Bangalore, Kamakshipalya DG Service Center, 24/7 Generator Breakdown Phone, Bangalore DG Workshop Address',
    robots: 'index, follow',
  },
  admin: {
    path: '/admin',
    canonicalUrl: `${SITE_ORIGIN}/admin`,
    title: 'Staff Enquiry & Dispatch Portal | GC Power Solution',
    description:
      'Authorized staff portal for managing GC Power Solution generator rental, repair, and AMC customer enquiries in Bangalore.',
    keywords:
      'GC Power Solution Staff Portal, DG Enquiry Management, Dispatch Admin Panel',
    robots: 'noindex, nofollow',
  },
};

export function resolveViewFromLocation(pathname: string, hash = ''): AppView {
  const cleanPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, '').toLowerCase() : pathname.toLowerCase();
  const cleanHash = hash.toLowerCase();

  if (
    cleanPath === '/admin' ||
    cleanPath === '/staff' ||
    cleanHash === '#admin' ||
    cleanHash === '#staff'
  ) {
    return 'admin';
  }
  if (cleanPath === '/services' || cleanHash === '#services') {
    return 'services';
  }
  if (
    cleanPath === '/rental-fleet' ||
    cleanPath === '/fleet' ||
    cleanHash === '#rental-fleet' ||
    cleanHash === '#fleet'
  ) {
    return 'fleet';
  }
  if (
    cleanPath === '/enquiry' ||
    cleanPath === '/enquiry-form' ||
    cleanHash === '#enquiry' ||
    cleanHash === '#enquiry-form'
  ) {
    return 'enquiry';
  }
  if (cleanPath === '/contact' || cleanHash === '#contact') {
    return 'contact';
  }
  return 'public';
}

export function getSeoForView(view: AppView): RouteSeoMeta {
  return ROUTE_SEO[view] ?? ROUTE_SEO.public;
}

export function getSeoForPath(pathname: string): RouteSeoMeta {
  return getSeoForView(resolveViewFromLocation(pathname));
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function injectSeoIntoHtml(html: string, pathname: string): string {
  const seo = getSeoForPath(pathname);
  const safeTitle = escapeHtmlText(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeKeywords = escapeHtmlAttr(seo.keywords);
  const safeRobots = escapeHtmlAttr(seo.robots);
  const safeCanonical = escapeHtmlAttr(seo.canonicalUrl);

  let output = html;
  output = output.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  output = output.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="description" content="${safeDesc}" />`
  );
  output = output.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="keywords" content="${safeKeywords}" />`
  );
  output = output.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="robots" content="${safeRobots}" />`
  );
  output = output.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    () => `<link rel="canonical" href="${safeCanonical}" />`
  );
  output = output.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:title" content="${escapeHtmlAttr(seo.title)}" />`
  );
  output = output.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:description" content="${safeDesc}" />`
  );
  output = output.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta property="og:url" content="${safeCanonical}" />`
  );
  output = output.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:title" content="${escapeHtmlAttr(seo.title)}" />`
  );
  output = output.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    () => `<meta name="twitter:description" content="${safeDesc}" />`
  );

  return output;
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyDocumentSeo(view: AppView): void {
  if (typeof document === 'undefined') return;
  const seo = getSeoForView(view);

  document.title = seo.title;
  upsertCanonicalLink(seo.canonicalUrl);
  upsertMetaTag('name', 'description', seo.description);
  upsertMetaTag('name', 'keywords', seo.keywords);
  upsertMetaTag('name', 'robots', seo.robots);
  upsertMetaTag('property', 'og:title', seo.title);
  upsertMetaTag('property', 'og:description', seo.description);
  upsertMetaTag('property', 'og:url', seo.canonicalUrl);
  upsertMetaTag('name', 'twitter:title', seo.title);
  upsertMetaTag('name', 'twitter:description', seo.description);
}
