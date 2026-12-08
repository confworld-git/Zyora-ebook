import { Helmet } from "react-helmet-async";

const SITE_NAME = "ZYORA E-Books";
export const SITE_URL = "https://ebooks.zyoraecom.in";
const DEFAULT_IMAGE = `${SITE_URL}/ebook_logo.png`;

const SEO = ({
  title,
  description,
  keywords = "",
  path = "/",
  image = DEFAULT_IMAGE,
  type = "website",
  noIndex = false,
  pageType = "WebPage",
  structuredData = [],
}) => {
  const fullTitle = title.includes("ZYORA")
    ? title
    : `${title} | ${SITE_NAME}`;

  const canonicalURL = `${SITE_URL}${path}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": pageType,
        "@id": `${canonicalURL}#webpage`,
        url: canonicalURL,
        name: fullTitle,
        description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        inLanguage: "en",
      },
      ...structuredData,
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: DEFAULT_IMAGE,
        },
      },
    ],
  };

  return (
    <Helmet>
      {/* Basic SEO */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && (
        <meta name="keywords" content={keywords} />
      )}
      <meta
        name="robots"
        content={
          noIndex
            ? "noindex, nofollow"
            : "index, follow, max-image-preview:large"
        }
      />
      <link rel="canonical" href={canonicalURL} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalURL} />
      <meta property="og:image" content={image} />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <script type="application/ld+json">
        {JSON.stringify(jsonLd).replace(/</g, "\\u003c")}
      </script>
    </Helmet>
  );
};

export default SEO;
