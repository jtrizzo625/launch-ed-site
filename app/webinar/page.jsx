import {
  WebinarHero,
  WhyThisMatters,
  YoullLearn,
  SaveYourSeat,
  Presenter,
  WebinarCTA,
} from "@/components/WebinarSections";

const title = "Free Webinar: Choosing a College and Major in the Age of AI | Launch Educational Consulting";
const description =
  "A free webinar for families of 9th–12th graders: a framework for choosing a college, major and career when the economy is changing so quickly.";

export const metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/webinar" },
  openGraph: {
    title,
    description,
    url: "/webinar",
    images: [{ url: "/hero-drawing.svg" }],
  },
};

export default function WebinarPage() {
  return (
    <>
      <WebinarHero />
      <WhyThisMatters />
      <YoullLearn />
      <SaveYourSeat />
      <Presenter />
      <WebinarCTA />
    </>
  );
}
