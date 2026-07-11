import { SITE, SERVICES, ALL_AREAS, AREA_WIKIDATA, SCHEMA } from "./config.mjs";

const orgId = `${SITE.domain}/#organization`;
const lbId = `${SITE.domain}/#localbusiness`;
const webId = `${SITE.domain}/#website`;
const logoId = `${SITE.domain}/#logo`;
const hoursId = `${SITE.domain}/#hours`;
const serviceAreaId = `${SITE.domain}/#servicearea`;
const geoCircleId = `${SITE.domain}/#geocircle`;
const primaryImageId = `${SITE.domain}/#primaryimage`;

function graph(entities) {
  return { "@context": "https://schema.org", "@graph": entities.filter(Boolean) };
}

function cityEntity(name) {
  const qid = AREA_WIKIDATA[name];
  return {
    "@type": "City",
    name,
    ...(qid ? { sameAs: `https://www.wikidata.org/wiki/${qid}` } : {}),
  };
}

function openingHoursSpec() {
  return SITE.openingHours.flatMap((block) =>
    block.days.map((day) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: day,
      opens: block.opens,
      closes: block.closes,
    }))
  );
}

function postalAddress() {
  return {
    "@type": "PostalAddress",
    streetAddress: SITE.address.street,
    addressLocality: SITE.address.city,
    addressRegion: SITE.address.region,
    postalCode: SITE.address.postalCode,
    addressCountry: SITE.address.country,
  };
}

function baseOrganization() {
  return {
    "@type": "Organization",
    "@id": orgId,
    name: SITE.name,
    url: `${SITE.domain}/`,
    logo: { "@id": logoId },
    image: { "@id": logoId },
    email: SITE.email,
    sameAs: [SITE.gbpUrl],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: SITE.phoneTel,
      email: SITE.email,
      contactType: "customer service",
      areaServed: "GB",
      availableLanguage: ["English"],
      hoursAvailable: { "@id": hoursId },
    },
  };
}

function baseLogo() {
  return {
    "@type": "ImageObject",
    "@id": logoId,
    url: `${SITE.domain}/assets/images/logo.webp`,
    contentUrl: `${SITE.domain}/assets/images/logo.webp`,
    width: "240",
    height: "160",
    caption: `${SITE.shortName} logo`,
    creator: { "@id": orgId },
  };
}

function baseWebsite() {
  return {
    "@type": "WebSite",
    "@id": webId,
    url: `${SITE.domain}/`,
    name: SITE.shortName,
    description: SCHEMA.businessDescription,
    publisher: { "@id": orgId },
    inLanguage: "en-GB",
  };
}

function hoursEntity() {
  return {
    "@type": "OpeningHoursSpecification",
    "@id": hoursId,
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  };
}

function primaryImageEntity(imagePath = "assets/images/garden-fencing-west-bromwich.webp", caption) {
  const url = `${SITE.domain}/${imagePath}`;
  return {
    "@type": "ImageObject",
    "@id": primaryImageId,
    url,
    contentUrl: url,
    width: "1200",
    height: "800",
    caption: caption || "Garden fencing installation in West Bromwich",
    creator: { "@id": orgId },
  };
}

function serviceAreaEntity() {
  return {
    "@type": "AdministrativeArea",
    "@id": serviceAreaId,
    name: "Sandwell",
    sameAs: "https://www.wikidata.org/wiki/Q285964",
    containsPlace: ALL_AREAS.map((a) => cityEntity(a.name)),
  };
}

function geoCircleEntity() {
  return {
    "@type": "GeoCircle",
    "@id": geoCircleId,
    geoMidpoint: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    geoRadius: "30000",
  };
}

function knowsAboutTerms() {
  return SCHEMA.knowsAbout.map((item) => {
    if (item.qid) {
      return {
        "@type": "DefinedTerm",
        name: item.name,
        sameAs: `https://www.wikidata.org/wiki/${item.qid}`,
      };
    }
    return item.name;
  });
}

function allAreaMentions() {
  return ALL_AREAS.map((a) => cityEntity(a.name));
}

function businessActions() {
  return [
    {
      "@type": "CommunicateAction",
      name: "Call for a fencing quote",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `tel:${SITE.phoneTel}`,
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
    },
    {
      "@type": "CommunicateAction",
      name: "Request a free fencing quote",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.domain}/#quote`,
        inLanguage: "en-GB",
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
    },
    {
      "@type": "CommunicateAction",
      name: "Contact form",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE.domain}/contact/`,
        inLanguage: "en-GB",
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
      },
    },
  ];
}

function offerCatalogEntity() {
  const commercialSlugs = ["commercial-fencing-west-bromwich", "security-fencing-west-bromwich"];
  const residential = SERVICES.filter((s) => !commercialSlugs.some((slug) => s.slug.includes(slug)));
  const commercial = SERVICES.filter((s) => commercialSlugs.some((slug) => s.slug.includes(slug)));

  const offer = (service) => ({
    "@type": "Offer",
    itemOffered: {
      "@type": "Service",
      "@id": `${SITE.domain}/${service.slug}/#service`,
      name: service.name,
      description: service.description,
      provider: { "@id": lbId },
      serviceType: service.shortName,
      areaServed: { "@id": serviceAreaId },
      url: `${SITE.domain}/${service.slug}/`,
    },
    url: `${SITE.domain}/${service.slug}/`,
    availability: "https://schema.org/InStock",
    eligibleRegion: { "@id": serviceAreaId },
  });

  return {
    "@type": "OfferCatalog",
    name: "Fencing services",
    itemListElement: [
      {
        "@type": "OfferCatalog",
        name: "Garden and residential fencing",
        itemListElement: residential.map(offer),
      },
      {
        "@type": "OfferCatalog",
        name: "Commercial and security fencing",
        itemListElement: commercial.map(offer),
      },
    ],
  };
}

function fullLocalBusiness() {
  return {
    "@type": "HomeAndConstructionBusiness",
    "@id": lbId,
    additionalType: "https://www.wikidata.org/wiki/Q148571",
    name: SITE.name,
    description: SCHEMA.businessDescription,
    disambiguatingDescription: SCHEMA.disambiguatingDescription,
    parentOrganization: { "@id": orgId },
    url: `${SITE.domain}/`,
    telephone: SITE.phoneTel,
    email: SITE.email,
    image: { "@id": primaryImageId },
    logo: { "@id": logoId },
    priceRange: SITE.priceRange,
    currenciesAccepted: "GBP",
    address: postalAddress(),
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.latitude,
      longitude: SITE.geo.longitude,
    },
    hasMap: SITE.gbpUrl,
    openingHoursSpecification: openingHoursSpec(),
    areaServed: [
      cityEntity("West Bromwich"),
      { "@id": serviceAreaId },
      { "@id": geoCircleId },
    ],
    knowsAbout: knowsAboutTerms(),
    sameAs: [SITE.gbpUrl],
    hasOfferCatalog: offerCatalogEntity(),
    potentialAction: businessActions(),
    mainEntityOfPage: { "@id": `${SITE.domain}/#webpage` },
  };
}

function baseEntities() {
  return [baseOrganization(), baseLogo(), baseWebsite(), hoursEntity()];
}

function mentionEntities(extra = []) {
  const base = SCHEMA.coreMentions.map((m) => ({
    "@type": m.type,
    name: m.name,
    ...(m.qid ? { sameAs: `https://www.wikidata.org/wiki/${m.qid}` } : {}),
  }));
  return [...base, ...extra];
}

function webPage({
  url,
  name,
  description,
  pageType = "WebPage",
  mainEntityId,
  aboutId,
  imagePath,
  imageCaption,
  speakableSelectors = [".hero h1", ".lead", ".page-header h1", "#quote-heading"],
  mentionsExtra = [],
}) {
  const pageId = `${url}#webpage`;
  const breadcrumbId = `${url}#breadcrumb`;
  return {
    "@type": pageType,
    "@id": pageId,
    url,
    name,
    description,
    isPartOf: { "@id": webId },
    about: aboutId ? { "@id": aboutId } : { "@id": lbId },
    ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : {}),
    primaryImageOfPage: { "@id": primaryImageId },
    dateModified: SCHEMA.dateModified,
    inLanguage: "en-GB",
    breadcrumb: { "@id": breadcrumbId },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: speakableSelectors,
    },
    mentions: mentionEntities(mentionsExtra),
  };
}

function breadcrumbs(items) {
  const last = items[items.length - 1];
  return {
    "@type": "BreadcrumbList",
    "@id": `${last.item}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.item,
    })),
  };
}

function faqPageEntity(faqs, pageUrl) {
  if (!faqs?.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    isPartOf: { "@id": `${pageUrl}#webpage` },
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a.replace(/<[^>]+>/g, ""),
      },
    })),
  };
}

function serviceChannel() {
  return {
    "@type": "ServiceChannel",
    serviceUrl: `${SITE.domain}/contact/`,
    servicePhone: SITE.phoneTel,
    availableLanguage: "English",
  };
}

function buildServiceEntity(service, meta) {
  const url = `${SITE.domain}/${service.slug}/`;
  const serviceId = `${url}#service`;
  return {
    "@type": "Service",
    "@id": serviceId,
    name: service.name,
    description: meta.description,
    url,
    image: `${SITE.domain}/assets/images/${service.image}`,
    provider: { "@id": lbId },
    areaServed: { "@id": serviceAreaId },
    serviceType: service.shortName,
    hoursAvailable: { "@id": hoursId },
    availableChannel: serviceChannel(),
    potentialAction: {
      "@type": "CommunicateAction",
      name: "Get a quote for this service",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${url}#quote`,
        inLanguage: "en-GB",
      },
    },
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };
}

function buildAreaServiceEntity(area, meta) {
  const url = `${SITE.domain}/${area.slug}/`;
  const serviceId = `${url}#service`;
  return {
    "@type": "Service",
    "@id": serviceId,
    name: `Fencing installation and repairs in ${area.name}`,
    description: meta.description,
    url,
    image: `${SITE.domain}/assets/images/${area.image || "garden-fencing-west-bromwich.webp"}`,
    provider: { "@id": lbId },
    areaServed: cityEntity(area.name),
    serviceType: "Fencing installation and repairs",
    hoursAvailable: { "@id": hoursId },
    availableChannel: serviceChannel(),
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };
}

function itemListEntity(url, name, items) {
  return {
    "@type": "ItemList",
    "@id": `${url}#itemlist`,
    name,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };
}

export function homeSchema(faqs) {
  const url = `${SITE.domain}/`;
  return graph([
    ...baseEntities(),
    primaryImageEntity(),
    geoCircleEntity(),
    serviceAreaEntity(),
    fullLocalBusiness(),
    webPage({
      url,
      name: "Fencing Company West Bromwich | Installations & Repairs",
      description:
        "Fencing installation and repairs in West Bromwich — garden fencing, closeboard, composite, gates and commercial fencing. Written quotes. Call 0121 405 2069.",
      mainEntityId: lbId,
      aboutId: lbId,
      speakableSelectors: [".hero h1", ".lead", "#quote-heading", ".trust-bar"],
      mentionsExtra: allAreaMentions(),
    }),
    breadcrumbs([{ name: "Home", item: url }]),
    faqPageEntity(faqs, url),
  ]);
}

export function serviceSchema({ service, faqs, meta }) {
  const url = `${SITE.domain}/${service.slug}/`;
  const serviceId = `${url}#service`;
  return graph([
    ...baseEntities(),
    primaryImageEntity(`assets/images/${service.image}`, service.alt || service.name),
    buildServiceEntity(service, meta),
    webPage({
      url,
      name: meta.title,
      description: meta.description,
      mainEntityId: serviceId,
      aboutId: serviceId,
      imagePath: `assets/images/${service.image}`,
      imageCaption: service.alt,
      speakableSelectors: [".page-header h1", ".content-main .lead", "#quote-heading"],
      mentionsExtra: [{ "@type": "Thing", name: service.shortName }],
    }),
    breadcrumbs([
      { name: "Home", item: `${SITE.domain}/` },
      { name: "Services", item: `${SITE.domain}/services/` },
      { name: service.name, item: url },
    ]),
    faqPageEntity(faqs, url),
  ]);
}

export function locationSchema({ area, faqs, meta }) {
  const url = `${SITE.domain}/${area.slug}/`;
  const serviceId = `${url}#service`;
  const postcodeMentions = (area.postcodes || []).map((pc) => ({
    "@type": "Place",
    name: `${area.name} ${pc}`,
  }));
  return graph([
    ...baseEntities(),
    primaryImageEntity(`assets/images/${area.image || "garden-fencing-west-bromwich.webp"}`, `Fencing in ${area.name}`),
    buildAreaServiceEntity(area, meta),
    webPage({
      url,
      name: meta.title,
      description: meta.description,
      mainEntityId: serviceId,
      aboutId: serviceId,
      speakableSelectors: [".page-header h1", ".content-main .lead", "#postcodes", "#quote-heading"],
      mentionsExtra: [cityEntity(area.name), ...postcodeMentions],
    }),
    breadcrumbs([
      { name: "Home", item: `${SITE.domain}/` },
      { name: "Areas We Cover", item: `${SITE.domain}/areas-we-cover/` },
      { name: area.name, item: url },
    ]),
    faqPageEntity(faqs, url),
  ]);
}

export function contactSchema(faqs) {
  const url = `${SITE.domain}/contact/`;
  return graph([
    ...baseEntities(),
    primaryImageEntity(),
    webPage({
      url,
      name: "Contact Fencing Company West Bromwich",
      description: `Contact Fencing Company West Bromwich — 0121 405 2069, ${SITE.address.street} ${SITE.address.postalCode}. Request a written fencing quote online.`,
      pageType: "ContactPage",
      mainEntityId: lbId,
      aboutId: lbId,
      speakableSelectors: [".page-header h1", ".lead", ".contact-card", "#quote-heading"],
    }),
    breadcrumbs([
      { name: "Home", item: `${SITE.domain}/` },
      { name: "Contact", item: url },
    ]),
    faqPageEntity(faqs, url),
  ]);
}

export function genericPageSchema({
  url,
  title,
  description,
  crumbs,
  faqs,
  pageType = "WebPage",
  mainEntityId = lbId,
  aboutId = lbId,
  itemList,
  speakableSelectors,
  mentionsExtra = [],
  imagePath,
  imageCaption,
}) {
  const entities = [
    ...baseEntities(),
    primaryImageEntity(imagePath, imageCaption),
  ];

  if (itemList) {
    entities.push(itemListEntity(url, itemList.name, itemList.items));
  }

  entities.push(
    webPage({
      url,
      name: title,
      description,
      pageType,
      mainEntityId: itemList ? `${url}#itemlist` : mainEntityId,
      aboutId,
      imagePath,
      imageCaption,
      speakableSelectors,
      mentionsExtra,
    }),
    breadcrumbs(crumbs),
    faqPageEntity(faqs, url),
  );

  return graph(entities);
}

export function servicesHubSchema({ title, description, faqs }) {
  const url = `${SITE.domain}/services/`;
  return genericPageSchema({
    url,
    title,
    description,
    crumbs: [
      { name: "Home", item: `${SITE.domain}/` },
      { name: "Services", item: url },
    ],
    faqs,
    mainEntityId: lbId,
    aboutId: lbId,
    itemList: {
      name: "Fencing services in West Bromwich",
      items: SERVICES.map((s) => ({
        name: s.name,
        url: `${SITE.domain}/${s.slug}/`,
      })),
    },
    speakableSelectors: [".page-header h1", ".lead", ".service-card-pro__head h2"],
  });
}

export function areasHubSchema({ title, description, faqs }) {
  const url = `${SITE.domain}/areas-we-cover/`;
  return genericPageSchema({
    url,
    title,
    description,
    crumbs: [
      { name: "Home", item: `${SITE.domain}/` },
      { name: "Areas We Cover", item: url },
    ],
    faqs,
    mainEntityId: serviceAreaId,
    aboutId: serviceAreaId,
    itemList: {
      name: "Fencing service areas in West Bromwich",
      items: ALL_AREAS.map((a) => ({
        name: `${a.name} (${a.postcodes?.slice(0, 2).join(", ")})`,
        url: `${SITE.domain}/${a.slug}/`,
      })),
    },
    speakableSelectors: [".page-header h1", ".lead", ".area-card__name"],
    mentionsExtra: allAreaMentions(),
  });
}

export function schemaScript(data) {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}
