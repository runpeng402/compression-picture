export type PopularSize = {
  value: number;
  unit: "KB" | "MB";
};

// Single source of truth for size landing pages: routes, sitemap and internal links all derive from this list.
export const POPULAR_SIZES: PopularSize[] = [
  { value: 5, unit: "KB" },
  { value: 8, unit: "KB" },
  { value: 10, unit: "KB" },
  { value: 15, unit: "KB" },
  { value: 20, unit: "KB" },
  { value: 30, unit: "KB" },
  { value: 40, unit: "KB" },
  { value: 50, unit: "KB" },
  { value: 60, unit: "KB" },
  { value: 70, unit: "KB" },
  { value: 80, unit: "KB" },
  { value: 90, unit: "KB" },
  { value: 100, unit: "KB" },
  { value: 150, unit: "KB" },
  { value: 200, unit: "KB" },
  { value: 250, unit: "KB" },
  { value: 300, unit: "KB" },
  { value: 400, unit: "KB" },
  { value: 500, unit: "KB" },
  { value: 600, unit: "KB" },
  { value: 800, unit: "KB" },
  { value: 900, unit: "KB" },
  { value: 1, unit: "MB" },
  { value: 2, unit: "MB" },
  { value: 5, unit: "MB" },
  { value: 10, unit: "MB" },
];

export const FORMAT_PAGES: { label: string; href: string }[] = [
  { label: "JPG to 50KB", href: "/jpg-to-50kb" },
  { label: "PNG to 50KB", href: "/png-to-50kb" },
  { label: "Passport Photo Compressor", href: "/passport-photo-size" },
  { label: "Visa Photo Compressor", href: "/visa-photo-compressor" },
];

export function formatSizeLabel(size: PopularSize): string {
  return `${size.value}${size.unit}`;
}

export function getSizeSlug(size: PopularSize): string {
  return `compress-to-${size.value}${size.unit.toLowerCase()}`;
}

export function getSizeHref(size: PopularSize): string {
  return `/${getSizeSlug(size)}`;
}

export function sizeToKB(size: PopularSize): number {
  return size.unit === "MB" ? size.value * 1024 : size.value;
}

export function findSizeBySlug(slug: string): PopularSize | undefined {
  return POPULAR_SIZES.find((size) => getSizeSlug(size) === slug);
}

// ---------- Optional per-page overrides for size landing pages ----------
// Keyed by route slug (e.g. "compress-to-10mb"). Empty on purpose: every size
// page keeps the shared template until an entry is added here.

export type SizePageSection =
  | { type: "heading"; text: string; level?: 2 | 3 }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] };

export type SizePageOverrideFaq = { question: string; answer: string };

export type SizePageOverride = {
  customTitle?: string;
  customDescription?: string;
  customH1?: string;
  customSubtitle?: string;
  customUsageLabel?: string;
  customSections?: SizePageSection[];
  customFaqs?: SizePageOverrideFaq[];
  lastModified?: string;
};

export const SIZE_PAGE_OVERRIDES: Record<string, SizePageOverride> = {
  "compress-to-100kb": {
    customTitle: "Compress Image to 100KB Online – Free, Private | CompressToKB",
    customDescription:
      "Reduce JPG, PNG, or WebP images under 100KB in your browser with zero server upload. Ideal for job portals, university admissions, and online applications.",
    customH1: "Compress Image to 100KB",
    customSubtitle:
      "Shrink JPG, PNG, or WebP photos and document scans under 100KB directly in your browser. Free, private, and ready for job, school, or portal uploads.",
    customUsageLabel: "job applications, university admissions, and online portal uploads",
    customSections: [
      { type: "heading", text: "Where a 100KB image limit commonly appears" },
      {
        type: "paragraph",
        text: "A 100-kilobyte cap is strict enough to matter, yet loose enough to keep a portrait usable — which is why several kinds of portals settle on it.",
      },
      {
        type: "list",
        items: [
          "Job application portals and HR systems that cap resume headshots and scanned certificates",
          "University admissions and scholarship uploads that bundle photos with transcripts",
          "Government and licensing portals with fixed upload fields",
          "Resume profile headshots that need to stay clear at small display sizes",
          "Supporting certificate scans attached to online applications",
        ],
      },
      { type: "heading", text: "JPG, PNG, or WebP at 100KB: which format works best?" },
      {
        type: "table",
        headers: ["Format", "Best for", "Behavior under 100KB", "Portal compatibility"],
        rows: [
          ["JPG / JPEG", "Photos, headshots, scanned documents", "Retains strong detail by lowering quality", "Widely accepted by forms and portals"],
          [
            "PNG",
            "Screenshots, flat graphics, sharp text",
            "No quality setting — size drops by using fewer colors, then fewer pixels; set Output Format to JPG for photos",
            "Commonly accepted but often hits size caps fast",
          ],
          ["WebP", "Modern blogs, web apps, landing pages", "Smallest file at similar visual quality", "Check rules first — some legacy portals reject WebP"],
        ],
      },
      { type: "heading", text: "Checklist if a portal still rejects your 100KB file" },
      {
        type: "list",
        ordered: true,
        items: [
          "Check the exact limit: some portals enforce 100,000 bytes while others allow 102,400 bytes, so leave a small buffer.",
          "Verify the file extension the form expects, such as .jpg, .jpeg, or .png.",
          "Confirm pixel dimensions and aspect ratio match the instructions.",
          "Rename the file to remove spaces or special characters that upload validators sometimes reject.",
        ],
      },
    ],
    customFaqs: [
      {
        question: "Is 100KB enough for a headshot or job application photo?",
        answer:
          "Yes, for a standard headshot or profile portrait. At typical form sizes, 100KB keeps facial features clear as long as the photo is tightly cropped, evenly lit, and uses a plain background. Heavy background clutter or a too-wide crop is what usually makes a small file look soft.",
      },
      {
        question: "Why did my PNG shrink in pixel dimensions to stay under 100KB?",
        answer:
          "PNG has no quality setting to lower. The tool first reduces the number of colors, and if the file is still over 100KB it reduces the pixel dimensions. If your PNG is a photo or a scan, set Output Format to JPG: it usually keeps more pixels at the same file size.",
      },
      {
        question: "What happens if my image is already smaller than 100KB?",
        answer:
          "It is returned unchanged unless you choose to convert it to JPG. The target is a ceiling, not a quota — the tool never enlarges a file that already fits.",
      },
      {
        question: "Are my ID scans or application photos uploaded to a server?",
        answer:
          "No. Everything runs locally in your browser using JavaScript. You can confirm this yourself: open your browser's DevTools, switch to the Network panel, click Compress Now, and you will see no upload request for your image.",
      },
    ],
    lastModified: "2026-12-25",
  },

  "compress-to-500kb": {
    customTitle: "Compress Image to 500KB Online – Crisp Web Photos | CompressToKB",
    customDescription:
      "Shrink JPG, PNG, or WebP images under 500KB locally in your browser without noticeable blur. Built for blog headers, product listings, and email attachments.",
    customH1: "Compress Image to 500KB",
    customSubtitle:
      "Keep sharp visual detail while reducing JPG, PNG, or WebP files under 500KB. Great for blogs, online stores, portfolios, and email attachments.",
    customUsageLabel: "blog headers, e-commerce product galleries, portfolios, and email attachments",
    customSections: [
      { type: "heading", text: "When 500KB is the practical sweet spot" },
      {
        type: "list",
        items: [
          "Blog and CMS hero images that should look crisp without slowing mobile readers",
          "E-commerce product galleries and marketplace listings with generous display areas",
          "Portfolio and case-study previews shown at large sizes on retina screens",
          "Email attachments that still need to clear mailbox limits",
          "Community forum posts and documentation uploads where 500KB is the stated cap",
        ],
      },
      { type: "heading", text: "Comparing 500KB with tighter and larger caps" },
      {
        type: "table",
        headers: ["Target", "Typical use", "Visual headroom", "Page speed impact"],
        rows: [
          ["100KB / 200KB", "Strict application portals and ID scans", "Moderate — best for single subjects", "Very fast on mobile networks"],
          ["500KB", "Hero images, product photos, galleries", "High — keeps textures and small text crisp", "Balanced sharpness and speed"],
          ["1MB+", "Full-width showcases, heavy attachments", "Very high — near-original viewing quality", "Slower if several appear on one page"],
        ],
      },
      { type: "heading", text: "Tips to keep 500KB images looking razor-sharp" },
      {
        type: "paragraph",
        text: "Crop to the width where the image will actually be displayed before compressing — a blog column rarely needs a 4000px original. Avoid compressing the same JPG over and over, since repeated lossy passes stack artifacts; go back to the original for each new export. For stores with dozens of shots, switch to Batch Processing: up to 100 images are reduced together and packaged in a local ZIP download.",
      },
    ],
    customFaqs: [
      {
        question: "Will a 500KB photo look blurry on desktop or mobile screens?",
        answer:
          "Rarely. At normal web display widths, a 500KB JPG or WebP usually looks sharp on both phone and desktop. Softness only shows up if you stretch it across a huge 4K or full-screen banner, or if the source photo was already blurry or dark.",
      },
      {
        question: "Can I compress an entire batch of product photos under 500KB at once?",
        answer:
          "Yes. Switch to Batch Processing, set 500 in the target field, and add up to 100 images. Each file is compressed to 500KB or less in your browser, then you can download the whole set as a ZIP archive.",
      },
      {
        question: "Why compress unpublished product or client images in the browser?",
        answer:
          "Because nothing is uploaded. Local processing keeps unreleased product shots, client work, and personal photos on your own device, which is useful when a campaign or contract is still under wraps.",
      },
      {
        question: "Will the output file size be exactly 500KB?",
        answer:
          "No — 500KB is the maximum. The tool aims for the highest quality that stays at or under 500KB, so the result is often slightly below it. If the original is already under 500KB, it is returned untouched.",
      },
    ],
    lastModified: "2026-12-22",
  },

  "compress-to-5mb": {
    customTitle: "Compress Image to 5MB Online – Large Photo Reducer | CompressToKB",
    customDescription:
      "Reduce large DSLR, mirrorless, or phone photos under 5MB (5,120 KB) in your browser. Private, no upload—built for email caps, cloud sharing, and printing.",
    customH1: "Compress Image to 5MB",
    customSubtitle:
      "Downsize oversized camera and phone photos to 5MB (5,120 KB) or less in your browser—built for email limits, cloud storage, and print proofing.",
    customUsageLabel: "email limits, cloud sharing, print proofing, and large camera photos",
    customSections: [
      { type: "heading", text: "Why trim camera and phone photos below 5MB?" },
      {
        type: "list",
        items: [
          "DSLR and mirrorless JPGs from high-megapixel sensors often land between 10MB and 30MB straight out of camera",
          "Phone photos quickly hit email and chat attachment caps when sent full size",
          "Online print proofing and design handoff portals commonly set a 5MB ceiling",
          "Cloud drives stay easier to sync when each photo is a reasonable size without losing viewing clarity",
          "High-resolution proofs reach clients faster over mobile data",
        ],
      },
      { type: "heading", text: "Should you pick 5MB, 1MB, or 500KB?" },
      {
        type: "table",
        headers: ["Target", "Best scenario", "Recommended when"],
        rows: [
          ["5MB (5,120 KB)", "Printing proofs, archiving, high-megapixel originals", "You need high resolution for zooming or cropping later"],
          ["1MB (1,024 KB)", "Sending several photos by email or chat", "You want quick transfers while keeping crisp detail"],
          ["500KB", "Websites, blogs, product listings", "You prioritize fast page loading on mobile connections"],
        ],
      },
      { type: "heading", text: "Working with very large files inside your browser" },
      {
        type: "paragraph",
        text: "CompressToKB accepts single images up to 100MB and does everything locally, so you do not have to upload a 30MB photo and download it again just to trim it. On phones with limited memory, running a few large photos at a time is smoother than loading a full batch of 100. If a file is already below 5MB, it is left exactly as it is.",
      },
    ],
    customFaqs: [
      {
        question: "Is a 5MB image good enough for printing?",
        answer:
          "For everyday prints and medium-size enlargements, yes — resolution matters more than file size. A 5MB JPG can look excellent at 8×10 inches or larger if its pixel dimensions are high enough; the MB number only tells you how much compressed data the file holds.",
      },
      {
        question: "How long does it take to compress a 20MB–100MB photo locally?",
        answer:
          "Usually a few seconds, because the image never travels over the network. Actual time depends on your device's CPU and available memory. If you are on a phone, processing a handful of very large photos per round is more comfortable than adding a full 100-file batch.",
      },
      {
        question: "If my photo is already 3MB, will compressing to 5MB make it larger?",
        answer:
          "No. 5MB is an upper limit. A 3MB photo already fits, so the tool returns the original file unchanged rather than trying to meet 5MB.",
      },
      {
        question: "Does CompressToKB convert RAW or HEIC files to 5MB JPGs?",
        answer:
          "No. It accepts JPG/JPEG, PNG, and WebP. PNG and WebP images can be saved as JPG with the Output Format setting, but RAW or HEIC files need to be exported as JPG first, then compressed here.",
      },
    ],
    lastModified: "2026-12-25",
  },

  "compress-to-10mb": {
    customTitle: "Compress Image to 10MB Online – Large Image Limit | CompressToKB",
    customDescription:
      "Compress oversized JPG, PNG, or WebP images under 10MB (10,240 KB) in your browser. No upload, no signup—for heavy attachments, CMS caps, and design proofs.",
    customH1: "Compress Image to 10MB",
    customSubtitle:
      "Shrink oversized JPG, PNG, or WebP images (up to 100MB input) to 10MB (10,240 KB) or less—strictly an image compressor, not a sample file download.",
    customUsageLabel: "heavy email attachments, CMS upload caps, photography proofs, and master assets",
    customSections: [
      { type: "heading", text: "What this 10MB tool does — and what it does not" },
      {
        type: "paragraph",
        text: "This page is a working tool for reducing oversized images, not a download library. It is built for one job and deliberately does not do another.",
      },
      {
        type: "list",
        items: [
          "Built for: reducing oversized 12MB–100MB JPG, PNG, and WebP images down to 10MB (10,240 KB) or less for heavy attachments, CMS caps, agency deliverables, and client proofing.",
          "Not for: downloading blank 10MB sample or test images, enlarging smaller files up to 10MB, or compressing PDFs, videos, and office documents.",
        ],
      },
      { type: "heading", text: "Common platforms and workflows with a 10MB image cap" },
      {
        type: "list",
        items: [
          "Strict email gateways that reject full-size photo attachments",
          "Client proofing and creative review links with per-file limits",
          "CMS media libraries that refuse raw camera exports",
          "Marketplace master artwork uploads with a fixed ceiling",
        ],
      },
      { type: "heading", text: "Practical note for 10MB target limits" },
      {
        type: "paragraph",
        text: "CompressToKB works in binary megabytes: 1MB equals 1,024KB, so 10MB means 10,240KB. Some upload forms cap files at a decimal 10,000,000 bytes instead, which is slightly tighter. If a portal still rejects the result at 10,240KB, lower the target by roughly 500KB (around 9,500KB) to leave a safety margin.",
      },
    ],
    customFaqs: [
      {
        question: "Does this page let me download a 10MB sample image?",
        answer:
          "No. CompressToKB is an online image compressor, not a sample-file download page. It takes your own large JPG, PNG, or WebP image and reduces it to 10MB or less in your browser.",
      },
      {
        question: "Can I compress PDFs, ZIPs, or other files to 10MB here?",
        answer:
          "No. The tool only handles still images — JPG/JPEG, PNG, and WebP. PDFs, archives, videos, and office documents are not supported.",
      },
      {
        question: "Will a 4MB photo be enlarged to reach 10MB?",
        answer:
          "No. The target is a maximum, not a required size. Files already below 10MB are returned unchanged; the tool never pads or upscales them.",
      },
      {
        question: "Why is the output slightly under 10,240KB instead of exactly 10.00 MB?",
        answer:
          "The compressor keeps the best quality that fits under the limit, which usually lands a little below rather than on the exact byte. That is intentional: upload forms reject anything above their cap, and many platforms treat 10MB as a decimal value (10,000,000 bytes) slightly smaller than 10,240KB. Stay under your portal's stated limit to avoid an unexplained rejection.",
      },
    ],
    lastModified: "2026-12-22",
  },

  "compress-to-20kb": {
    customTitle: "Compress Image to 20KB Online – Signatures & Forms | CompressToKB",
    customDescription:
      "Compress signature scans and strict-limit photos under 20KB directly in your browser. No upload or watermark—built to keep strokes and faces readable.",
    customH1: "Compress Image to 20KB",
    customSubtitle:
      "Shrink handwritten signature scans and strict-limit photos under 20KB locally in your browser, keeping strokes crisp and personal scans private.",
    customUsageLabel: "handwritten signature scans and strict online portal limits",
    customSections: [
      { type: "heading", text: "4 steps to keep a 20KB signature crisp and readable" },
      {
        type: "list",
        ordered: true,
        items: [
          "Sign with a dark pen on plain white paper — black ink on white gives the compressor maximum contrast to work with.",
          "Photograph the paper in even, shadow-free lighting, holding the camera parallel to the page.",
          "Crop tightly around the signature, removing empty white margins; fewer wasted pixels means more budget for pen strokes.",
          "If your signature is a PNG, set Output Format to JPG unless the form asks for PNG. Photographed signatures usually keep more pixels under 20KB as JPG, and a transparent background becomes white.",
        ],
      },
      { type: "heading", text: "Why tiny targets like 20KB also shrink pixel dimensions" },
      {
        type: "paragraph",
        text: "At 20KB, JPEG quality can only go so low before becoming unreadable. When quality alone is not enough, CompressToKB scales the image down step by step — quality first, dimensions second — so the result lands at or under 20KB while keeping as much detail as possible.",
      },
      { type: "heading", text: "Common 20KB upload errors to check" },
      {
        type: "list",
        items: [
          "Blank backgrounds turning gray or speckled from extreme compression",
          "Pixel dimension rules: many signature fields also specify an exact width × height, so check the portal's instructions",
          "PNG signatures looking unexpectedly small after dimension scaling — set Output Format to JPG if the form accepts it",
        ],
      },
    ],
    customFaqs: [
      {
        question: "How do I keep my signature from turning blurry under 20KB?",
        answer:
          "Start with high contrast: black ink on white paper, cropped closely so the signature fills most of the frame. Shoot straight on in even light and use JPG rather than PNG. Those three choices give the compressor the most useful detail to preserve.",
      },
      {
        question: "Is it safe to compress my handwritten signature online?",
        answer:
          "Yes. CompressToKB processes the image entirely in your browser; the file never leaves your device or reaches a server, so your signature stays as private as any other local file.",
      },
      {
        question: "Why does my PNG signature shrink drastically in dimensions?",
        answer:
          "PNG has no quality setting to lower, so the tool reduces the number of colors first and the pixel dimensions second. A photographed signature contains paper texture that PNG stores poorly, so it can shrink a lot. Set Output Format to JPG to keep more pixels under 20KB.",
      },
      {
        question: "Can a portrait photo fit cleanly inside 20KB?",
        answer:
          "It can, though the smaller the face appears in the frame, the softer it becomes. Crop to a head-and-shoulders portrait, use a plain background, and avoid busy textures so more of the 20KB goes toward facial features.",
      },
    ],
    lastModified: "2026-12-25",
  },

  "compress-to-50kb": {
    customTitle: "Compress Image to 50KB Online – Exam & ID Photos | CompressToKB",
    customDescription:
      "Reduce JPG, PNG, or WebP photos under 50KB locally in your browser. Free, zero upload—tailored for exam registrations, application forms, and ID portraits.",
    customH1: "Compress Image to 50KB",
    customSubtitle:
      "Compress portraits and application photos under 50KB in your browser. Keep facial features clear for exam registrations, job forms, and online portals.",
    customUsageLabel: "exam registrations, ID portraits, and application form uploads",
    customSections: [
      { type: "heading", text: "5-point checklist before uploading a 50KB photo" },
      {
        type: "table",
        headers: ["Check", "What to verify", "Why it matters"],
        rows: [
          ["File size", "At or below 50KB (some forms enforce 50,000 bytes)", "Exceeding by even 1KB triggers rejection"],
          ["Format", "Confirm whether the form wants JPG/JPEG or PNG", "Legacy portals often block WebP or PNG"],
          ["Crop & framing", "Face centered, plain background, minimal empty margin", "More of the 50KB budget goes to facial clarity"],
          ["Lighting & sharpness", "Even front light, sharp eyes", "Low-light grain wastes valuable kilobytes"],
          ["Dimensions / ratio", "Check required pixel width × height if listed", "Portals may reject mismatched proportions"],
        ],
      },
      { type: "heading", text: "50KB vs 20KB vs 100KB: choosing the right limit" },
      {
        type: "list",
        items: [
          "20KB — tight signature fields and very strict thumbnail slots",
          "50KB — the most common middle ground for ID portraits, exam registrations, and job application forms, where faces must stay recognisable",
          "100KB — a better fit when a headshot or a document scan carries small text that should remain easy to read",
        ],
      },
      { type: "heading", text: "Batch prep for multiple application documents" },
      {
        type: "paragraph",
        text: "Applying to several roles or courses at once? Switch to Batch Processing, set the target to 50KB, and add your photos together — up to 100 files are compressed locally and delivered as one ZIP download. Nothing is uploaded, so personal documents stay on your device throughout.",
      },
    ],
    customFaqs: [
      {
        question: "Is 50KB sharp enough for an exam or ID application photo?",
        answer:
          "Usually yes. At typical ID or application-photo dimensions, a 50KB portrait keeps facial features clear if the background is plain, the face is centered, and the crop is tight. Fine detail in the background is the first thing compression discards.",
      },
      {
        question: "Should I choose JPG or PNG for a 50KB photo?",
        answer:
          "Use JPG for photographs, unless the form asks for PNG. A PNG photo can only get smaller by losing colors and pixel dimensions, so at 50KB it ends up much smaller on screen than a JPG. If your photo is a PNG, set Output Format to JPG before you compress it.",
      },
      {
        question: "Are passport or exam photos uploaded to any server?",
        answer:
          "No. Compression runs entirely in your browser on your own device, so exam photos and personal documents are never uploaded.",
      },
      {
        question: "Can I also adjust pixel width and height here?",
        answer:
          "The tool sizes the file to your target KB and only reduces dimensions when needed to fit. If a portal demands an exact pixel width × height, crop the photo to that ratio first, then compress it to 50KB here.",
      },
    ],
    lastModified: "2026-12-25",
  },

  "compress-to-200kb": {
    customTitle: "Compress Image to 200KB Online – Sharp ID Scans | CompressToKB",
    customDescription:
      "Compress ID scans, certificates, and photos under 200KB in your browser so small text stays legible. 100% local processing with no signup or watermark.",
    customH1: "Compress Image to 200KB",
    customSubtitle:
      "Reduce ID cards, certificates, and detailed photos under 200KB locally in your browser while preserving readable text and clear edges.",
    customUsageLabel: "ID card scans, certificates, transcripts, and detailed form attachments",
    customSections: [
      { type: "heading", text: "Why 200KB matters for text-heavy scans" },
      {
        type: "paragraph",
        text: "Scans of documents carry dense detail — names, numbers, seals, and lines of small print. 200KB gives the compressor enough room to keep those marks readable while still producing a light file.",
      },
      {
        type: "list",
        items: [
          "National ID card and passport data-page scans",
          "Academic transcripts and diplomas with small grades and seals",
          "Insurance claim and rental verification documents",
          "Employer onboarding uploads that require clear ID copies",
          "Product detail shots where label text must stay sharp",
        ],
      },
      { type: "heading", text: "How to keep small text legible under 200KB" },
      {
        type: "list",
        ordered: true,
        items: [
          "Shoot flat and straight-on so edges stay sharp instead of angling away from the camera",
          "Crop out the desk or table around the document before compressing",
          "Use strong, even lighting — shadows and noise consume compression detail",
          "Use JPG for camera photos of paper documents; if yours is a PNG, set Output Format to JPG",
        ],
      },
      { type: "heading", text: "How 200KB compares to tighter scan limits" },
      {
        type: "table",
        headers: ["Limit", "Text readability on full-page scans", "Best fit"],
        rows: [
          ["50KB / 100KB", "Fine for portraits or small cards; dense text can soften", "Headshots, compact ID fronts"],
          ["200KB", "Balances crisp small text with a compact file size", "Certificates, passports, detailed forms"],
          ["500KB", "Near-original sharpness for dense tables", "Multi-column documents and web galleries"],
        ],
      },
    ],
    customFaqs: [
      {
        question: "Will small text on my ID or certificate stay readable at 200KB?",
        answer:
          "In most cases, yes — provided the document fills the frame, is shot straight-on, and is evenly lit. Cropping away desk space before compression gives the small text more of the 200KB budget. Very dense fine print can still soften, so check the result before submitting.",
      },
      {
        question: "Why compress ID and passport scans only in the browser?",
        answer:
          "Because identity documents should not leave your computer through an unknown upload. CompressToKB runs locally; the file exists only in your browser's memory while the tab is open and is never sent to a server.",
      },
      {
        question: "Can I compress front-and-back ID scans together?",
        answer:
          "Yes. Open Batch Processing, set 200 as the target, and add both sides plus any supporting pages — up to 100 images are reduced in one pass and can be saved as a ZIP archive.",
      },
      {
        question: "What if my PNG screenshot of a certificate shrinks in width?",
        answer:
          "The tool reduces the number of colors in a PNG first. If the file is still over 200KB, it reduces the pixel dimensions, which can make small text harder to read. For a scanned or photographed certificate, set Output Format to JPG to keep more pixels.",
      },
    ],
    lastModified: "2026-12-25",
  },
};

export function getSizePageOverride(slug: string): SizePageOverride | undefined {
  return SIZE_PAGE_OVERRIDES[slug];
}

// Single conversion from override FAQs to the { q, a } shape used by both the
// visible FAQ block and FAQPage JSON-LD, so the two can never drift apart.
export function resolveOverrideFaqs(override?: SizePageOverride): { q: string; a: string }[] | undefined {
  if (!override?.customFaqs?.length) return undefined;
  return override.customFaqs.map((item) => ({ q: item.question, a: item.answer }));
}

// ---------- Adjacent target links (in-body internal linking) ----------
// Sorted once so "nearest sizes" is always derived from the single POPULAR_SIZES source.
const SORTED_SIZES: PopularSize[] = [...POPULAR_SIZES].sort((a, b) => sizeToKB(a) - sizeToKB(b));

// Directed link lists for high-traffic pages: send weight to priority targets.
const RELATED_SIZE_OVERRIDES: Record<string, string[]> = {
  "compress-to-1mb": [
    "compress-to-500kb",
    "compress-to-200kb",
    "compress-to-100kb",
    "compress-to-2mb",
    "compress-to-5mb",
  ],
  "compress-to-15kb": [
    "compress-to-10kb",
    "compress-to-20kb",
    "compress-to-50kb",
    "compress-to-100kb",
  ],
  "compress-to-400kb": [
    "compress-to-200kb",
    "compress-to-500kb",
    "compress-to-100kb",
    "compress-to-1mb",
  ],
  "compress-to-90kb": [
    "compress-to-50kb",
    "compress-to-100kb",
    "compress-to-150kb",
    "compress-to-200kb",
  ],
  "compress-to-600kb": ["compress-to-500kb", "compress-to-800kb", "compress-to-1mb"],
  "compress-to-500kb": [
    "compress-to-200kb",
    "compress-to-100kb",
    "compress-to-1mb",
    "compress-to-5mb",
  ],
  "compress-to-2mb": [
    "compress-to-1mb",
    "compress-to-500kb",
    "compress-to-5mb",
    "compress-to-10mb",
  ],
  "compress-to-10mb": ["compress-to-5mb", "compress-to-2mb", "compress-to-1mb"],
};

export type RelatedSizeLink = { slug: string; href: string; label: string };

const MAX_RELATED_LINKS = 4;

/**
 * Returns up to 4 related size pages for the given slug.
 * - Directed overrides win when configured.
 * - Otherwise picks the 2 nearest smaller and 2 nearest larger sizes (by sizeToKB).
 * - Every candidate is validated against POPULAR_SIZES; missing slugs and self-links are dropped.
 */
export function getRelatedSizeLinks(slug: string): RelatedSizeLink[] {
  const bySlug = new Map(SORTED_SIZES.map((size) => [getSizeSlug(size), size]));
  const self = bySlug.get(slug);
  if (!self) return [];

  const picked: PopularSize[] = [];
  const seen = new Set<string>([slug]);
  const push = (size?: PopularSize) => {
    if (!size) return;
    const key = getSizeSlug(size);
    if (seen.has(key)) return;
    seen.add(key);
    picked.push(size);
  };

  const directed = RELATED_SIZE_OVERRIDES[slug];
  if (directed?.length) {
    for (const candidate of directed) {
      if (picked.length >= MAX_RELATED_LINKS + 1) break;
      push(bySlug.get(candidate));
    }
  } else {
    const index = SORTED_SIZES.findIndex((size) => getSizeSlug(size) === slug);
    [index - 2, index - 1, index + 1, index + 2].forEach((i) => {
      if (i >= 0 && i < SORTED_SIZES.length) push(SORTED_SIZES[i]);
    });
    if (picked.length < MAX_RELATED_LINKS) {
      const remaining = SORTED_SIZES.filter((size) => !seen.has(getSizeSlug(size))).sort(
        (a, b) => Math.abs(sizeToKB(a) - sizeToKB(self)) - Math.abs(sizeToKB(b) - sizeToKB(self)),
      );
      while (picked.length < MAX_RELATED_LINKS && remaining.length) push(remaining.shift());
    }
  }

  return picked.map((size) => ({
    slug: getSizeSlug(size),
    href: getSizeHref(size),
    label: formatSizeLabel(size),
  }));
}
