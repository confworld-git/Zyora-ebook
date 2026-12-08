import { Helmet } from "react-helmet-async";

const SITE_NAME = "ZYORA E-Books";
const SITE_URL = "https://ebooks.zyoraecom.in";
const DEFAULT_IMAGE = `${SITE_URL}/ebook_logo.png`;

const SEO = ({
  title,
  description,
  keywords = "",
  path = "/",
  image = DEFAULT_IMAGE,
  type = "website",
  noIndex = false,
}) => {
  const fullTitle = title.includes("ZYORA")
    ? title
    : `${title} | ${SITE_NAME}`;

  const canonicalURL = `${SITE_URL}${path}`;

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
    </Helmet>
  );
};

export default SEO;
