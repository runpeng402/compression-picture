import { Metadata } from "next";
import ImageCompressorTool from "@/components/ImageCompressorTool";
import FaqSection, { FaqItem } from "@/components/FaqSection";
import { US_VISA_PHOTO } from "@/lib/photoSpecs";
import { SITE_NAME, buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: `U.S. Visa Photo Crop & Compress – 600x600, Under 240KB | ${SITE_NAME}`,
  description:
    "Crop a DS-160 visa photo to a 600x600 square JPG under 240KB, or compress a photo for another country's visa form. Free, and your photo never leaves your browser.",
  path: "/visa-photo-compressor",
  ogTitle: "Visa Photo Compressor",
  ogSize: "240KB or less",
});

const FAQ: FaqItem[] = [
  {
    q: "What is the file size limit for a U.S. DS-160 visa photo?",
    a: "The U.S. Department of State requires a square color JPEG of 240 kB or less, between 600×600 and 1200×1200 pixels, with a compression ratio of 20:1 or less. This page starts with a 230KB limit, so the file stays under 240 kB whichever way the form counts a kilobyte.",
  },
  {
    q: "How do I crop my photo to 600×600 pixels?",
    a: "Upload the photo, drag it until the head fills the oval and the eyes sit in the blue band, then click Compress Now. You get a square 600×600 JPG, or 900×900 or 1200×1200 if you choose a larger size and your photo has enough pixels. Small photos are never enlarged.",
  },
  {
    q: "How big should the head be in the photo?",
    a: "From the top of the hair to the bottom of the chin, the head should be 50% to 69% of the image height. The eyes should be 56% to 69% of the height above the bottom edge. The guide on the crop area follows these numbers, but it does not detect your face, so check the position yourself.",
  },
  {
    q: "Does the tool check that my photo will be accepted?",
    a: "No. It checks the file: shape, pixels, format, size and compression ratio. You still need a recent photo with a plain white or off-white background, no glasses and no retouching. The embassy or consulate makes the final decision.",
  },
  {
    q: "Can I use this photo for the Diversity Visa (green card) lottery?",
    a: "The file format matches: the Diversity Visa entry asks for a JPEG of exactly 600×600 pixels and 240 kB or less, so keep the 600×600 setting. Read the instructions for the current program year before you submit.",
  },
  {
    q: "What about other countries' visa photos?",
    a: "Each country and visa portal publishes its own limits. Choose Other country, enter the official size limit in KB, and download the result. That mode changes the file size only, so crop the photo to the required shape first.",
  },
  {
    q: "Is my visa photo uploaded?",
    a: "No. Compression runs entirely in your browser and your photo never leaves your device.",
  },
];

export default function VisaPhotoPage() {
  return (
    <>
      <ImageCompressorTool
        initialTargetSize={String(US_VISA_PHOTO.defaultTargetKB)}
        initialOutputFormat="jpg"
        photoPreset="us-visa"
        titleOverride="Visa Photo Crop and Compressor"
        descriptionOverride="Crop your photo to the square size and file limit of the U.S. DS-160, or reduce the file size for another country's visa form."
      />
      <FaqSection items={FAQ} />
    </>
  );
}
