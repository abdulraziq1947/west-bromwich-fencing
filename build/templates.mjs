import { SITE, SERVICES, ALL_AREAS, PRIMARY_AREAS, NAV, TRUST_ITEMS, WHY_CHOOSE, HOME_FAQS, GENERAL_FAQS, FEATURED_AREAS_HOME } from "./config.mjs";

export function assetPath(depth, file) {
  return `${depth === 0 ? "" : "../".repeat(depth)}${file}`;
}

export function pageUrl(slug, depth) {
  if (!slug || slug === "/") return depth === 0 ? "./" : "../".repeat(depth);
  return `${depth === 0 ? "" : "../".repeat(depth)}${slug}/`;
}

function tallyIframe() {
  const src = SITE.tallyEmbed;
  return `<div class="tally-form__inner"><iframe data-tally-src="${src}" width="100%" height="500" frameborder="0" marginheight="0" marginwidth="0" title="Request a free fencing quote"></iframe></div>`;
}

export function quoteBlock() {
  return `<div class="tally-form">${tallyIframe()}</div>`;
}

export function quoteSection({ depth, title = "Get a Free Fencing Quote", text, showBenefits = true }) {
  return `<section class="section quote-section" id="quote" aria-labelledby="quote-heading">
  <div class="container quote-layout">
    <div>
      <span class="eyebrow">Free quote</span>
      <h2 id="quote-heading">${title}</h2>
      <p class="lead">${text || "Use the form to send fence length, postcode and photos if available. We respond with an itemised written quote before any work is booked."}</p>
      ${showBenefits ? `<ul class="quote-benefits">
        <li>Written quote with scope of work stated</li>
        <li>Garden, repair, gate and commercial enquiries</li>
        <li>West Bromwich postcodes (B70, B71) and nearby Sandwell areas and nearby Sandwell and the Black Country areas</li>
        <li>Call ${SITE.phone} if you prefer to speak first</li>
      </ul>` : ""}
    </div>
    ${quoteBlock()}
  </div>
</section>`;
}

export function sidebarNav(depth) {
  return `<aside class="sidebar-panel" aria-labelledby="sidebar-nav">
  <h2 id="sidebar-nav">Quick links</h2>
  <p class="text-muted">Call <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> anytime, or scroll to the quote form below.</p>
  <ul class="sidebar-links">${SERVICES.slice(0, 6).map((s) => `<li><a href="${pageUrl(s.slug, depth)}">${s.shortName}</a></li>`).join("")}
  <li><a href="${pageUrl("services", depth)}">All services</a></li>
  <li><a href="${pageUrl("areas-we-cover", depth)}">Areas &amp; postcodes</a></li></ul>
  <a class="btn btn--primary" href="#quote" style="width:100%;margin-top:1.25rem">Go to quote form</a>
</aside>`;
}

export function faqSection(faqs, heading = "Frequently asked questions") {
  if (!faqs?.length) return "";
  return `<section class="section section--low" aria-labelledby="faq-heading">
  <div class="container">
    <h2 id="faq-heading">${heading}</h2>
    <div class="faq-list">${faqs.map((f) => `<details class="faq-item"><summary>${f.q}<span class="icon" aria-hidden="true">expand_more</span></summary><div class="faq-item__answer"><p>${f.a}</p></div></details>`).join("")}</div>
  </div>
</section>`;
}

export function mapSection() {
  return `<section class="section" aria-labelledby="map-heading">
  <div class="container">
    <h2 id="map-heading">Office location</h2>
    <p class="text-muted">${SITE.address.street}, ${SITE.address.city} ${SITE.address.postalCode}</p>
    <div class="map-wrap" style="margin-top:1.5rem">
      <iframe src="${SITE.mapEmbed}" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="Map showing ${SITE.shortName} at ${SITE.address.street}, West Bromwich"></iframe>
    </div>
    <p style="margin-top:1rem"><a href="${SITE.gbpUrl}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>
  </div>
</section>`;
}

export function ctaBanner(depth) {
  return `<section class="section section--cta" aria-labelledby="cta-heading">
  <div class="container" style="text-align:center;max-width:720px">
    <h2 id="cta-heading">Request your free quote</h2>
    <p class="lead" style="color:rgba(255,255,255,0.85);margin-bottom:1.5rem">Describe your fencing project using the form or call ${SITE.phone}.</p>
    <div class="btn-group" style="justify-content:center">
      <a class="btn btn--white" href="${pageUrl("", depth)}#quote">Get a free fencing quote</a>
      <a class="btn btn--outline" href="tel:${SITE.phoneTel}">Call ${SITE.phone}</a>
    </div>
  </div>
</section>`;
}

function header(depth, currentPath) {
  return `<header class="site-header">
  <div class="container site-header__inner">
    <a class="logo" href="${pageUrl("", depth)}">
      <img src="${assetPath(depth, "assets/images/logo.webp")}" alt="${SITE.shortName}" width="44" height="44">
      <span>${SITE.brandNav}</span>
    </a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span><span></span><span></span></button>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul>${NAV.map((item) => {
        const slug = item.href === "/" ? "" : item.href.replace(/^\//, "").replace(/\/$/, "");
        const href = pageUrl(slug, depth);
        const current = currentPath === item.href || (item.href !== "/" && currentPath.startsWith(item.href));
        return `<li><a href="${href}"${current ? ' aria-current="page"' : ""}>${item.label}</a></li>`;
      }).join("")}</ul>
    </nav>
    <div class="header-cta">
      <a class="btn btn--primary" href="${pageUrl("", depth)}#quote">Get a Free Quote</a>
    </div>
  </div>
</header>`;
}

function footer(depth) {
  const serviceLinks = SERVICES.map((s) => `<li><a href="${pageUrl(s.slug, depth)}">${s.shortName}</a></li>`).join("");
  const areaLinks = PRIMARY_AREAS.slice(0, 8).map((a) => `<li><a href="${pageUrl(a.slug, depth)}">${a.name}</a></li>`).join("");
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-col footer-brand">
      <img class="footer-brand__logo" src="${assetPath(depth, "assets/images/logo-footer.webp")}" alt="${SITE.shortName}" width="160" height="48">
      <strong>${SITE.name}</strong>
      <p>${SITE.address.street}, ${SITE.address.city} ${SITE.address.postalCode}. Fencing installation and repairs across West Bromwich, Sandwell and nearby West Midlands towns.</p>
      <p><a href="tel:${SITE.phoneTel}">${SITE.phone}</a> | <a href="${SITE.gbpUrl}" target="_blank" rel="noopener noreferrer">Google Business Profile</a></p>
    </div>
    <div class="footer-col"><h4>Services</h4><ul>${serviceLinks}</ul></div>
    <div class="footer-col"><h4>Areas</h4><ul>${areaLinks}<li><a href="${pageUrl("areas-we-cover", depth)}">All areas</a></li></ul></div>
    <div class="footer-col"><h4>Company</h4><ul>
      <li><a href="${pageUrl("about", depth)}">About</a></li>
      <li><a href="${pageUrl("gallery", depth)}">Gallery</a></li>
      <li><a href="${pageUrl("reviews", depth)}">Reviews</a></li>
      <li><a href="${pageUrl("contact", depth)}">Contact</a></li>
      <li><a href="${pageUrl("", depth)}#quote">Get a quote</a></li>
    </ul></div>
    <div class="footer-col"><h4>Legal</h4><ul>
      <li><a href="${pageUrl("privacy-policy", depth)}">Privacy Policy</a></li>
      <li><a href="${pageUrl("terms-and-conditions", depth)}">Terms &amp; Conditions</a></li>
      <li><a href="${pageUrl("gdpr-policy", depth)}">GDPR Policy</a></li>
      <li><a href="${pageUrl("cookies-policy", depth)}">Cookies Policy</a></li>
    </ul></div>
  </div>
  <div class="container footer-bottom"><p>&copy; ${new Date().getFullYear()} ${SITE.shortName}. All rights reserved.</p></div>
</footer>
<div class="mobile-cta"><div class="mobile-cta__inner">
  <a class="btn btn--primary" href="${pageUrl("", depth)}#quote">Free Quote</a>
  <a class="btn btn--secondary" href="tel:${SITE.phoneTel}">Call Now</a>
</div></div>`;
}

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`;

export function layout({ depth = 0, currentPath = "/", title, description, canonical, ogImage, schema, body }) {
  const path = currentPath === "/" ? "/" : (currentPath.startsWith("/") ? currentPath : `/${currentPath}`);
  const canonicalUrl = canonical || `${SITE.domain}${path}`;
  const image = ogImage || `${SITE.domain}/assets/images/garden-fencing-west-bromwich.webp`;
  return `<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonicalUrl}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:image" content="${image}">
<meta property="og:locale" content="en_GB">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${assetPath(depth, "assets/images/favicon.webp")}" type="image/webp">
<link rel="apple-touch-icon" href="${assetPath(depth, "assets/images/logo.webp")}">
${FONTS}
<link rel="stylesheet" href="${assetPath(depth, "css/styles.css")}">
${schema || ""}
<script async src="https://tally.so/widgets/embed.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to main content</a>
${header(depth, currentPath)}
<main id="main">${body}</main>
${footer(depth)}
<script src="${assetPath(depth, "js/main.js")}" defer></script>
</body></html>`;
}

export function breadcrumbsHtml(crumbs, depth) {
  return `<nav class="breadcrumbs container" aria-label="Breadcrumb">${crumbs.map((c, i) => {
    if (i === crumbs.length - 1) return `<span aria-current="page">${c.name}</span>`;
    return `<a href="${pageUrl(c.slug ?? "", depth)}">${c.name}</a><span>/</span>`;
  }).join("")}</nav>`;
}

export function trustBar() {
  return `<section class="trust-bar"><div class="container trust-bar__grid">${TRUST_ITEMS.map((t) => `<div class="trust-bar__item"><strong>${t.title}</strong>${t.text}</div>`).join("")}</div></section>`;
}

export function stitchServicesGrid(depth) {
  return `<div class="service-card-grid">${SERVICES.map((s) => `<article class="service-card-pro">
  <div class="service-card-pro__content">
    <div class="service-card-pro__head"><span class="icon icon--fill" aria-hidden="true">${s.icon}</span><h3><a href="${pageUrl(s.slug, depth)}">${s.shortName}</a></h3></div>
    <p class="service-card-pro__desc">${s.description}</p>
    <p class="service-card-pro__detail">${s.cardDetail || s.description}</p>
    <a class="stitch-card__link" href="${pageUrl(s.slug, depth)}">View service <span class="icon" aria-hidden="true">arrow_forward</span></a>
  </div>
  <div class="service-card-pro__media"><a href="${pageUrl(s.slug, depth)}" tabindex="-1" aria-hidden="true"><img src="${assetPath(depth, `assets/images/${s.image}`)}" alt="${s.alt}" loading="lazy" width="480" height="320"></a></div>
</article>`).join("")}</div>`;
}

export function hubServicesGrid(depth) {
  return `<div class="service-card-grid service-card-grid--hub">${SERVICES.map((s) => `<article class="service-card-pro service-card-pro--hub">
  <div class="service-card-pro__content">
    <div class="service-card-pro__head"><span class="icon icon--fill" aria-hidden="true">${s.icon}</span><h2><a href="${pageUrl(s.slug, depth)}">${s.shortName}</a></h2></div>
    <p class="service-card-pro__desc">${s.description}</p>
    <p class="service-card-pro__detail">${s.cardDetail || s.description}</p>
    <a class="btn btn--secondary" href="${pageUrl(s.slug, depth)}">View service <span class="icon" aria-hidden="true">arrow_forward</span></a>
  </div>
  <div class="service-card-pro__media"><img src="${assetPath(depth, `assets/images/${s.image}`)}" alt="${s.alt}" loading="lazy" width="520" height="340"></div>
</article>`).join("")}</div>`;
}

export function areasGrid(depth, areas = ALL_AREAS) {
  return `<div class="areas-grid areas-grid--rich">${areas.map((a) => `<a class="area-card" href="${pageUrl(a.slug, depth)}"><span class="area-card__name">${a.name}</span><span class="area-card__postcodes">${a.postcodes?.join(", ") || ""}</span></a>`).join("")}</div>`;
}

export function galleryGrid(depth) {
  const imgs = [...SERVICES.map((s) => ({ src: s.image, alt: s.alt })), { src: "garden-fencing-great-barr.webp", alt: "Garden fencing in Great Barr, West Bromwich" }];
  return `<div class="gallery-grid">${imgs.map((i) => `<figure class="gallery-item"><img src="${assetPath(depth, `assets/images/${i.src}`)}" alt="${i.alt}" loading="lazy" width="400" height="300"></figure>`).join("")}</div>`;
}

function howItWorksSection() {
  return `<section class="section section--low" aria-labelledby="process-heading">
  <div class="container">
    <span class="eyebrow">How it works</span>
    <h2 id="process-heading">From enquiry to written quote</h2>
    <div class="steps-grid">
      <div class="step-card"><span class="step-card__num">1</span><h3>Send details</h3><p>Postcode, approximate fence length, material preference and photos for repair jobs, via the form or phone 24/7.</p></div>
      <div class="step-card"><span class="step-card__num">2</span><h3>Written quote</h3><p>We respond with an itemised quote stating materials, scope, removal of old fencing if included, and estimated duration.</p></div>
      <div class="step-card"><span class="step-card__num">3</span><h3>Schedule work</h3><p>Installation or repair is booked after you accept the quote. Scope does not change without agreement.</p></div>
    </div>
  </div>
</section>`;
}

function materialsSection(depth) {
  return `<section class="section" aria-labelledby="materials-heading">
  <div class="container">
    <span class="eyebrow">Materials</span>
    <h2 id="materials-heading">Timber, composite and metal fencing</h2>
    <div class="info-grid">
      <div class="info-card"><h3>Timber closeboard &amp; feather edge</h3><p>Pressure-treated timber for rear garden privacy. Closeboard gives a solid face; feather edge overlaps boards for a traditional profile at lower cost than closeboard.</p><a href="${pageUrl("closeboard-fencing-west-bromwich", depth)}">Closeboard</a> | <a href="${pageUrl("feather-edge-fencing-west-bromwich", depth)}">Feather edge</a></div>
      <div class="info-card"><h3>Composite panels</h3><p>Wood-plastic panels with matched posts - lower ongoing maintenance than stained timber. Suited to homeowners who prefer not to treat boards annually.</p><a href="${pageUrl("composite-fencing-west-bromwich", depth)}">Composite fencing</a></div>
      <div class="info-card"><h3>Commercial &amp; security metal</h3><p>Mesh, palisade and welded systems for yards, schools and sites where specification exceeds domestic garden fencing.</p><a href="${pageUrl("commercial-fencing-west-bromwich", depth)}">Commercial</a> | <a href="${pageUrl("security-fencing-west-bromwich", depth)}">Security</a></div>
    </div>
  </div>
</section>`;
}

export function gbpReviewsPanel() {
  return `<div class="gbp-panel">
  <span class="icon icon--fill" aria-hidden="true">reviews</span>
  <h2>Customer reviews on Google</h2>
  <p class="text-muted">Feedback from customers is published on our Google Business Profile. Read recent reviews there or leave your own after completed work.</p>
  <a class="btn btn--primary" href="${SITE.gbpUrl}" target="_blank" rel="noopener noreferrer" style="margin-top:1rem">View Google reviews</a>
</div>`;
}

export function homePage(depth, schema) {
  const body = `<section class="hero" aria-labelledby="hero-heading">
  <div class="hero__bg"><img src="${assetPath(depth, "assets/images/garden-fencing-west-bromwich.webp")}" alt="Garden fencing at a West Bromwich residential property" width="1600" height="900" fetchpriority="high"><div class="hero__overlay"></div></div>
  <div class="container hero__content">
    <h1 id="hero-heading">Fencing Company West Bromwich</h1>
    <p class="lead">Fencing installation and repair work across West Bromwich, Sandwell and nearby West Midlands towns. Garden fencing, closeboard, composite panels, wooden gates, and commercial perimeter fencing.</p>
    <div class="btn-group">
      <a class="btn btn--primary" href="#quote">Get a Free Quote</a>
      <a class="btn btn--outline" href="${pageUrl("gallery", depth)}">View gallery</a>
    </div>
  </div>
</section>
${trustBar()}
${quoteSection({ depth, title: "Get a Free Fencing Quote" })}
<section class="section" aria-labelledby="why-heading">
  <div class="container split-section">
    <div>
      <span class="eyebrow">Working with us</span>
      <h2 id="why-heading">Fencing work explained before you commit</h2>
      <div style="display:grid;gap:1rem;margin-top:1.5rem">${WHY_CHOOSE.map((f) => `<div class="feature-panel"><span class="icon icon--fill" aria-hidden="true">${f.icon}</span><div><h3>${f.title}</h3><p>${f.text}</p></div></div>`).join("")}</div>
    </div>
    <div class="split-section__media"><img src="${assetPath(depth, "assets/images/fence-installation-west-bromwich.webp")}" alt="Fence installation work at a West Bromwich property" loading="lazy" width="600" height="750"></div>
  </div>
</section>
<section class="section section--dark" aria-labelledby="services-heading">
  <div class="container">
    <div class="section-head"><h2 id="services-heading">Fencing services in West Bromwich</h2><div class="rule"></div></div>
    ${stitchServicesGrid(depth)}
    <p style="margin-top:2rem;text-align:center"><a class="btn btn--white" href="${pageUrl("services", depth)}">All services</a></p>
  </div>
</section>
<section class="section" aria-labelledby="areas-heading">
  <div class="container areas-split">
    <div>
      <h2 id="areas-heading">Areas we cover</h2>
      <p class="lead">Installation and repair work across West Bromwich and nearby Sandwell towns — each town page lists postcodes served.</p>
      <ul class="areas-list">${FEATURED_AREAS_HOME.map((a) => `<li><span class="icon icon--fill" aria-hidden="true">location_on</span><a href="${pageUrl(a.slug, depth)}">${a.name}</a> <span class="text-muted">(${a.postcodes?.slice(0, 2).join(", ")})</span></li>`).join("")}</ul>
      <p style="margin-top:1.5rem"><a href="${pageUrl("areas-we-cover", depth)}">View all ${ALL_AREAS.length} areas with postcodes</a></p>
    </div>
    <div class="map-wrap"><iframe src="${SITE.mapEmbed}" loading="lazy" title="Map of West Bromwich service area" allowfullscreen></iframe></div>
  </div>
</section>
${materialsSection(depth)}
${howItWorksSection()}
<section class="section section--low" aria-labelledby="gallery-heading">
  <div class="container">
    <h2 id="gallery-heading">Project photographs</h2>
    <p class="text-muted">Examples of garden, repair and installation work. <a href="${pageUrl("gallery", depth)}">Full gallery</a></p>
    <div style="margin-top:1.5rem">${galleryGrid(depth)}</div>
  </div>
</section>
<section class="section" aria-labelledby="reviews-heading">
  <div class="container">${gbpReviewsPanel()}</div>
</section>
${faqSection([...HOME_FAQS, ...GENERAL_FAQS])}
${ctaBanner(depth)}`;

  return layout({
    depth, currentPath: "/",
    title: "Fencing Company West Bromwich | Installations & Repairs | Free Quote",
    description: "Fencing installation and repairs in West Bromwich — garden fencing, closeboard, composite, gates and commercial fencing. Written quotes. Call 0121 405 2069.",
    canonical: `${SITE.domain}/`, schema, body,
  });
}

export function pageHeader(h1, intro, eyebrow) {
  return `<header class="page-header"><div class="container">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h1>${h1}</h1>${intro ? `<p class="lead">${intro}</p>` : ""}</div></header>`;
}

export function contentPage({ depth, currentPath, title, description, h1, intro, sections = [], image, faqs, schema, infoCards, eyebrow }) {
  const parts = currentPath.split("/").filter(Boolean);
  const crumbs = [{ name: "Home", slug: "" }];
  let path = "";
  parts.forEach((p) => { path = p; crumbs.push({ name: p.replace(/-/g, " "), slug: path }); });
  crumbs[crumbs.length - 1].name = h1;

  const main = `<article class="content-main">
    ${image ? `<img class="hero-image" src="${assetPath(depth, `assets/images/${image}`)}" alt="${h1}" loading="eager" width="900" height="500">` : ""}
    ${intro ? `<p class="lead">${intro}</p>` : ""}
    ${infoCards ? `<div class="info-grid">${infoCards.map((c) => `<div class="info-card"><h3>${c.title}</h3><p>${c.body}</p>${c.list ? `<ul>${c.list.map((l) => `<li><span class="icon icon--fill" aria-hidden="true">check_circle</span>${l}</li>`).join("")}</ul>` : ""}</div>`).join("")}</div>` : ""}
    ${sections.map((s) => `<section aria-labelledby="${s.id || "sec"}"><h2 id="${s.id || "sec"}">${s.h2}</h2>${s.body}</section>`).join("")}
  </article>`;

  const body = `${pageHeader(h1, null, eyebrow)}
${breadcrumbsHtml(crumbs, depth)}
<div class="container content-grid content-grid--wide">${main}${sidebarNav(depth)}</div>
${quoteSection({ depth, title: "Get a quote for this page", showBenefits: false })}
${faqs?.length ? faqSection(faqs) : ""}
${ctaBanner(depth)}`;

  return layout({ depth, currentPath, title, description, schema, body });
}

export { HOME_FAQS, GENERAL_FAQS, SERVICES, ALL_AREAS, PRIMARY_AREAS, SITE };
