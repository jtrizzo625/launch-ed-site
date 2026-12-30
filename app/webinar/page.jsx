import {
  WebinarHero,
  WebinarAudience,
  WebinarLearn,
  Presenter,
  WebinarCTA,
} from "@/components/WebinarSections";
import WebinarStickyCTA from "@/components/WebinarStickyCTA";

const title = "Free Webinar: Choosing a College and Major in the Age of AI | Launch Educational Consulting";
const description =
  "A free webinar for families of 9th–12th graders: a framework for choosing a college, major and career when the economy is changing so quickly.";
const ogImage = "https://www.launcheduconsulting.com/webinar-og.png";
const ogImageAlt = "Free webinar: Choosing a College and Major in the Age of AI. James Rizzo · Launch Educational Consulting.";

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/webinar" },
  openGraph: {
    title,
    description,
    url: "/webinar",
    siteName: "Launch Educational Consulting",
    type: "website",
    images: [{ url: ogImage, width: 1200, height: 630, alt: ogImageAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [ogImage],
  },
};

export default function WebinarPage() {
  return (
    <div className="webinar-page">
      <WebinarHero />
      <WebinarAudience />
      <WebinarLearn />
      <Presenter />
      <WebinarCTA />
      <WebinarStickyCTA />
    </div>
  );
}
