import Link from "next/link";
import {
  PopularSize,
  SizePageOverride,
  SizePageSection,
  formatSizeLabel,
  getRelatedSizeLinks,
  getSizeSlug,
  resolveOverrideFaqs,
} from "@/lib/compressionSizes";
import { SITE_NAME } from "@/lib/site";

type Faq = { q: string; a: string };

function getUsageContext(size: PopularSize): string {
  if (size.unit === "MB") return "email attachments, website uploads, chat apps and cloud storage limits";
  if (size.value <= 20) return "scanned signatures and small photos on exam and job application forms";
  if (size.value <= 50) return "photos on job portals, exam registrations and government application forms";
  if (size.value <= 100) return "profile pictures, ID photos and thumbnails";
  if (size.value <= 250) return "visa and application photos, and document images on online portals";
  if (size.value <= 500) return "document scans, university applications and product photos";
  return "email attachments, website images and social media sharing";
}

export function getSizeFaqs(size: PopularSize): Faq[] {
  const label = formatSizeLabel(size);
  return [
    {
      q: `Will reducing an image to ${label} lose quality?`,
      a: `${SITE_NAME} keeps the highest quality that still fits under ${label}. If quality alone is not enough, it also lowers the image dimensions. Text and faces usually remain clear${
        size.unit === "KB" && size.value <= 20 ? ", but at very small sizes the image will be noticeably smaller" : ""
      }.`,
    },
    {
      q: `Will the file be exactly ${label}?`,
      a: `The result is always at or below ${label}, usually just under it. Upload forms reject files above the limit, so the tool never goes over it. If the original file is already smaller than ${label}, it is returned unchanged.`,
    },
    {
      q: `Is it free to compress images to ${label}?`,
      a: `Yes. ${SITE_NAME} is free, needs no registration and adds no watermark. Images are processed in your browser and never uploaded.`,
    },
  ];
}

function renderSection(section: SizePageSection, index: number) {
  switch (section.type) {
    case "heading":
      return section.level === 3 ? (
        <h3 key={index} className="text-base font-semibold text-slate-800">
          {section.text}
        </h3>
      ) : (
        <h2 key={index} className="text-xl font-bold text-slate-900">
          {section.text}
        </h2>
      );
    case "paragraph":
      return (
        <p key={index} className="text-sm text-slate-600 leading-relaxed">
          {section.text}
        </p>
      );
    case "list":
      return section.ordered ? (
        <ol key={index} className="list-decimal list-inside space-y-2 text-sm text-slate-600">
          {section.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ol>
      ) : (
        <ul key={index} className="list-disc list-inside space-y-2 text-sm text-slate-600">
          {section.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "table":
      return (
        <div key={index} className="overflow-x-auto">
          <table className="w-full text-sm text-left border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                {section.headers.map((header, i) => (
                  <th key={i} scope="col" className="px-3 py-2 font-semibold border-b border-slate-200">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.rows.map((row, r) => (
                <tr key={r} className="border-b border-slate-100 last:border-b-0">
                  {row.map((cell, c) => (
                    <td key={c} className="px-3 py-2 text-slate-600 align-top">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

type SEOContentProps = {
  size: PopularSize;
  faqs: Faq[];
  override?: SizePageOverride;
};

export default function SEOContent({ size, faqs, override }: SEOContentProps) {
  const label = formatSizeLabel(size);
  const displayFaqs = resolveOverrideFaqs(override) ?? faqs;
  const customSections = override?.customSections;
  const relatedLinks = getRelatedSizeLinks(getSizeSlug(size));

  return (
    <div className="w-full pb-12 mt-12 border-t border-slate-100 pt-10">
      <h2 className="text-xl font-bold text-slate-900 mb-6">How to Compress an Image to {label}</h2>
      {customSections?.length ? (
        <div className="space-y-4 mb-10">{customSections.map((section, index) => renderSection(section, index))}</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <ol className="list-decimal list-inside space-y-3 text-sm text-slate-600 bg-slate-50 p-6 rounded-2xl">
            <li>Upload your JPG, PNG or WebP image in the tool above.</li>
            <li>The target size is already set to <strong>{label}</strong>.</li>
            <li>Click <strong>Compress Now</strong> and wait a few seconds.</li>
            <li>Click <strong>Download Result</strong> to save the compressed file.</li>
          </ol>
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-1">Stays under {label}</h3>
              <p className="text-xs text-slate-500">
                {override?.customUsageLabel ?? (
                  <>The compressed file never exceeds {label}, which suits {getUsageContext(size)}.</>
                )}
              </p>
            </div>
            <div className="p-4 rounded-xl border border-slate-100">
              <h3 className="font-semibold text-slate-800 mb-1">Private by design</h3>
              <p className="text-xs text-slate-500">
                Images are processed locally in your browser and are never uploaded to a server.
              </p>
            </div>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold text-slate-900 mb-6">FAQ about {label} Compression</h2>
      <div className="space-y-6 text-sm text-slate-600">
        {displayFaqs.map((item) => (
          <div key={item.q}>
            <h3 className="font-medium text-slate-800 mb-1">{item.q}</h3>
            <p>{item.a}</p>
          </div>
        ))}
      </div>

      {relatedLinks.length > 0 && (
        <nav aria-label="Other target sizes" className="mt-10 pt-8 border-t border-slate-100">
          <h2 className="text-base font-semibold text-slate-800 mb-3">Try another target size</h2>
          <div className="flex flex-wrap gap-2">
            {relatedLinks.map((link) => (
              <Link
                key={link.slug}
                href={link.href}
                className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-sm font-medium text-blue-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
