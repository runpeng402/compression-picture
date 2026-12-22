import { Metadata } from "next";
import { notFound } from "next/navigation";
import ImageCompressorTool from "@/components/ImageCompressorTool";
import SEOContent, { getSizeFaqs } from "@/components/SEOContent";
import {
  POPULAR_SIZES,
  findSizeBySlug,
  formatSizeLabel,
  getSizeHref,
  getSizePageOverride,
  getSizeSlug,
  resolveOverrideFaqs,
  sizeToKB,
} from "@/lib/compressionSizes";
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata, jsonLdScript } from "@/lib/site";

// Only the sizes listed in POPULAR_SIZES exist; every other path must return a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return POPULAR_SIZES.map((size) => ({ slug: getSizeSlug(size) }));
}

type PageProps = {
  params: { slug: string };
};

export function generateMetadata({ params }: PageProps): Metadata {
  const size = findSizeBySlug(params.slug);
  if (!size) return {};
  const label = formatSizeLabel(size);
  const override = getSizePageOverride(params.slug);
  return buildPageMetadata({
    title: override?.customTitle ?? `Compress Image to ${label} Online – Free, Exact Size | ${SITE_NAME}`,
    description:
      override?.customDescription ??
      `Compress JPG, PNG or WebP images to ${label} or less in seconds. Free online tool that runs in your browser – no upload, no signup, no watermark.`,
    path: getSizeHref(size),
    ogTitle: `Compress to ${label}`,
    ogSize: label,
  });
}

export default function SizePage({ params }: PageProps) {
  const size = findSizeBySlug(params.slug);
  if (!size) notFound();

  const label = formatSizeLabel(size);
  const url = absoluteUrl(getSizeHref(size));
  const override = getSizePageOverride(getSizeSlug(size));
  const heading = override?.customH1 ?? `Compress Image to ${label}`;
  const faqs = resolveOverrideFaqs(override) ?? getSizeFaqs(size);

  const jsonLdPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: heading,
    url,
    description: override?.customDescription ?? `Online tool to compress an image to ${label} or less.`,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
  };

  const jsonLdFaq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const jsonLdBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: `Compress to ${label}`, item: url },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLdPage)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLdFaq)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(jsonLdBreadcrumb)} />
      <ImageCompressorTool
        initialTargetSize={String(sizeToKB(size))}
        titleOverride={heading}
        subtitleOverride={override?.customSubtitle}
      >
        <SEOContent size={size} faqs={faqs} override={override} />
      </ImageCompressorTool>
    </>
  );
}
