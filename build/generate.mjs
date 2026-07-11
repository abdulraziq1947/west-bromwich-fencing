import { mkdirSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { SITE, SERVICES, ALL_AREAS, PRIMARY_AREAS, SECONDARY_AREAS, HOME_FAQS, GENERAL_FAQS } from "./config.mjs";
import { serviceContent, locationContent, PAGE_CONTENT, LEGAL_PAGES } from "./content.mjs";
import { homeSchema, serviceSchema, locationSchema, contactSchema, genericPageSchema, servicesHubSchema, areasHubSchema, schemaScript } from "./schema.mjs";
import {
  homePage,
  contentPage,
  layout,
  hubServicesGrid,
  areasGrid,
  galleryGrid,
  quoteSection,
  faqSection,
  mapSection,
  ctaBanner,
  breadcrumbsHtml,
  pageHeader,
  pageUrl,
  assetPath,
  gbpReviewsPanel,
  sidebarNav,
} from "./templates.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function writePage(relativeDir, html) {
  const dir = join(root, relativeDir);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html, "utf8");
  console.log(`Generated ${relativeDir || "root"}/index.html`);
}

writePage("", homePage(0, schemaScript(homeSchema(HOME_FAQS))));

function genericLayout({ depth, path, slug, title, description, h1, intro, bodyHtml, faqs, schema, eyebrow }) {
  const crumbs = [{ name: "Home", slug: "" }, { name: h1, slug: slug || path.replace(/\/$/, "") }];
  const html = `${pageHeader(h1, intro, eyebrow)}
${breadcrumbsHtml(crumbs, depth)}
<section class="section"><div class="container">${bodyHtml || ""}</div></section>
${quoteSection({ depth, showBenefits: false })}
${faqs?.length ? faqSection(faqs) : ""}
${ctaBanner(depth)}`;
  writePage(path.replace(/\/$/, ""), layout({ depth, currentPath: path, title, description, schema, body: html }));
}

function legalLayout({ depth, path, slug, title, description, h1, intro, bodyHtml, schema, eyebrow }) {
  const crumbs = [{ name: "Home", slug: "" }, { name: h1, slug }];
  const html = `${pageHeader(h1, intro, eyebrow)}
${breadcrumbsHtml(crumbs, depth)}
<section class="section section--low"><div class="container legal-document">${bodyHtml || ""}</div></section>`;
  writePage(slug, layout({ depth, currentPath: path, title, description, schema, body: html }));
}

// About
{
  const c = PAGE_CONTENT.about;
  const url = `${SITE.domain}/about/`;
  genericLayout({
    depth: 1, path: "about/", slug: "about", title: c.title, description: c.description, h1: c.h1, intro: null, eyebrow: c.eyebrow,
    bodyHtml: `<div class="content-grid content-grid--wide"><article class="content-main">${c.body}</article>${sidebarNav(1)}</div>`,
    faqs: c.faqs,
    schema: schemaScript(genericPageSchema({
      url,
      title: c.title,
      description: c.description,
      crumbs: [{ name: "Home", item: `${SITE.domain}/` }, { name: "About", item: url }],
      faqs: c.faqs,
      mainEntityId: `${SITE.domain}/#organization`,
      aboutId: `${SITE.domain}/#organization`,
      speakableSelectors: [".page-header h1", ".content-main h2", ".content-main p", "#quote-heading"],
    })),
  });
}

// Services hub
{
  const c = PAGE_CONTENT.services;
  const url = `${SITE.domain}/services/`;
  writePage("services", layout({
    depth: 1, currentPath: "/services/", title: c.title, description: c.description,
    schema: schemaScript(servicesHubSchema({ title: c.title, description: c.description, faqs: [...c.faqs, ...GENERAL_FAQS.slice(0, 2)] })),
    body: `${pageHeader(c.h1, c.intro, "Our services")}
${breadcrumbsHtml([{ name: "Home", slug: "" }, { name: "Services" }], 1)}
<section class="section"><div class="container">${hubServicesGrid(1)}</div></section>
<section class="section section--low"><div class="container"><h2>Choosing a service</h2><p class="lead">Garden fencing suits most residential boundaries. Closeboard and feather edge differ in appearance and cost. Composite panels reduce annual maintenance. Commercial and security fencing is quoted to site specification - describe boundary length and access when enquiring.</p></div></section>
${quoteSection({ depth: 1, showBenefits: false })}
${faqSection([...c.faqs, ...GENERAL_FAQS.slice(0, 2)], "Services FAQs")}
${ctaBanner(1)}`,
  }));
}

// Areas hub
{
  const c = PAGE_CONTENT.areas;
  const url = `${SITE.domain}/areas-we-cover/`;
  writePage("areas-we-cover", layout({
    depth: 1, currentPath: "/areas-we-cover/", title: c.title, description: c.description,
    schema: schemaScript(areasHubSchema({ title: c.title, description: c.description, faqs: c.faqs })),
    body: `${pageHeader(c.h1, c.intro, "Coverage")}
${breadcrumbsHtml([{ name: "Home", slug: "" }, { name: "Areas We Cover" }], 1)}
<section class="section"><div class="container">
<h2>Primary service areas</h2>
<p class="text-muted">Click a town for postcodes served and local fencing detail.</p>
${areasGrid(1, PRIMARY_AREAS)}
<h2 style="margin-top:3rem">Also covered</h2>
<p class="text-muted">Additional Sandwell and West Midlands neighbourhoods — each link opens a dedicated page with postcodes.</p>
${areasGrid(1, SECONDARY_AREAS)}
</div></section>
${quoteSection({ depth: 1, showBenefits: false })}
${faqSection(c.faqs, "Areas FAQs")}
${ctaBanner(1)}`,
  }));
}

// Gallery
{
  const c = PAGE_CONTENT.gallery;
  const url = `${SITE.domain}/gallery/`;
  genericLayout({
    depth: 1, path: "gallery/", slug: "gallery", title: c.title, description: c.description, h1: c.h1, intro: c.intro, eyebrow: "Photographs",
    bodyHtml: galleryGrid(1),
    schema: schemaScript(genericPageSchema({
      url,
      title: c.title,
      description: c.description,
      crumbs: [{ name: "Home", item: `${SITE.domain}/` }, { name: "Gallery", item: url }],
      imagePath: "assets/images/garden-fencing-west-bromwich.webp",
      imageCaption: "Fencing project photographs in West Bromwich",
      speakableSelectors: [".page-header h1", ".lead", ".gallery-item"],
    })),
  });
}

// Reviews ?, GBP only, no fabricated quotes
{
  const c = PAGE_CONTENT.reviews;
  const url = `${SITE.domain}/reviews/`;
  genericLayout({
    depth: 1, path: "reviews/", slug: "reviews", title: c.title, description: c.description, h1: c.h1, intro: c.intro, eyebrow: "Google reviews",
    bodyHtml: gbpReviewsPanel(),
    schema: schemaScript(genericPageSchema({
      url,
      title: c.title,
      description: c.description,
      crumbs: [{ name: "Home", item: `${SITE.domain}/` }, { name: "Reviews", item: url }],
      speakableSelectors: [".page-header h1", ".lead", ".gbp-panel"],
      mentionsExtra: [{ "@type": "WebPage", name: "Google Business Profile reviews", url: SITE.gbpUrl }],
    })),
  });
}

// Contact
{
  const c = PAGE_CONTENT.contact;
  const url = `${SITE.domain}/contact/`;
  writePage("contact", layout({
    depth: 1, currentPath: "/contact/", title: c.title, description: c.description,
    schema: schemaScript(contactSchema(c.faqs)),
    body: `<header class="page-header section--cta" style="background:var(--primary-container);color:#fff;padding:4rem 0"><div class="container"><h1 style="color:#fff">${c.h1}</h1><p class="lead" style="color:rgba(255,255,255,0.85)">${c.intro}</p></div></header>
${breadcrumbsHtml([{ name: "Home", slug: "" }, { name: "Contact" }], 1)}
<section class="section"><div class="container"><div class="contact-grid">
<div class="contact-card"><h3>Phone</h3><p><a href="tel:${SITE.phoneTel}">${SITE.phone}</a></p></div>
<div class="contact-card"><h3>Address</h3><p>${SITE.address.street}<br>${SITE.address.city}<br>${SITE.address.postalCode}</p></div>
<div class="contact-card"><h3>Hours</h3><p>Enquiries accepted 24 hours a day by phone and online form. We respond during working hours.</p></div>
<div class="contact-card"><h3>Google Business Profile</h3><p><a href="${SITE.gbpUrl}" target="_blank" rel="noopener noreferrer">View on Google Maps</a></p></div>
</div></div></section>
${quoteSection({ depth: 1, title: "Fill out the form below for a free fencing quote", showBenefits: false })}
<section class="section section--low"><div class="container"><h2>Service areas</h2>${areasGrid(1)}</div></section>
${mapSection()}
${faqSection(c.faqs, "Contact FAQs")}
${ctaBanner(1)}`,
  }));
}

for (const service of SERVICES) {
  const content = serviceContent(service);
  writePage(service.slug, contentPage({
    depth: 1, currentPath: `/${service.slug}/`, title: content.title, description: content.description,
    h1: content.h1, intro: content.intro, sections: content.sections, image: service.image,
    infoCards: content.infoCards, faqs: content.faqs, eyebrow: content.eyebrow,
    schema: schemaScript(serviceSchema({ service, faqs: content.faqs, meta: { title: content.title, description: content.description } })),
  }));
}

for (const area of ALL_AREAS) {
  const content = locationContent(area);
  writePage(area.slug, contentPage({
    depth: 1, currentPath: `/${area.slug}/`, title: content.title, description: content.description,
    h1: content.h1, intro: content.intro, sections: content.sections,
    image: area.image || "garden-fencing-west-bromwich.webp", faqs: content.faqs, eyebrow: content.eyebrow,
    schema: schemaScript(locationSchema({ area, faqs: content.faqs, meta: { title: content.title, description: content.description } })),
  }));
}

for (const legal of LEGAL_PAGES) {
  const url = `${SITE.domain}${legal.path}`;
  legalLayout({
    depth: 1,
    path: legal.path,
    slug: legal.slug,
    title: legal.title,
    description: legal.description,
    h1: legal.h1,
    intro: legal.intro || null,
    eyebrow: legal.eyebrow,
    bodyHtml: legal.body,
    schema: schemaScript(genericPageSchema({
      url,
      title: legal.title,
      description: legal.description,
      crumbs: [{ name: "Home", item: `${SITE.domain}/` }, { name: legal.h1, item: url }],
      mainEntityId: `${SITE.domain}/#organization`,
      aboutId: `${SITE.domain}/#organization`,
      speakableSelectors: [".page-header h1", ".legal-document h2", ".legal-document p"],
    })),
  });
}

const pages = ["", "about", "services", "areas-we-cover", "gallery", "reviews", "contact", ...LEGAL_PAGES.map((l) => l.slug), ...SERVICES.map((s) => s.slug), ...ALL_AREAS.map((a) => a.slug)];
writeFileSync(join(root, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${SITE.domain}/${p ? `${p}/` : ""}</loc><changefreq>${p === "" ? "weekly" : "monthly"}</changefreq><priority>${p === "" ? "1.0" : "0.85"}</priority></url>`).join("\n")}
</urlset>`, "utf8");

writeFileSync(join(root, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`, "utf8");

console.log("\nSite generation complete.");
