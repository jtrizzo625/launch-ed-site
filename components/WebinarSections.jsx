import Script from "next/script";
import Link from "next/link";
import { Headshot } from "@/components/Sections";
import { site } from "@/lib/site";

const calendlyUrl = "https://calendly.com/jamestrizzo/choosing-a-college-and-major-in-the-age-of-ai";
const calendlyEmbedUrl = `${calendlyUrl}?hide_gdpr_banner=1&background_color=f3f5f7&text_color=1b2430&primary_color=b4521f`;

export function WebinarHero() {
  return (
    <section className="hero blueprint">
      <div className="wrap">
        <div className="hero-copy webinar-hero">
          <span className="hero-tag">FREE WEBINAR · FOR FAMILIES OF 9TH–11TH GRADERS</span>
          <h1>Choosing a College and Major in the <em>Age of AI</em></h1>
          <div className="dim" aria-hidden="true">
            <span className="tick" /><span className="rule" /><span className="val">9–11</span><span className="rule" /><span className="tick" />
          </div>
          <p className="lede" style={{ maxWidth: 580 }}>A framework for families with teens</p>
          <div className="btn-row">
            <a href="#book" className="btn btn-primary">Register →</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function WhyThisMatters() {
  return (
    <section className="section white">
      <div className="wrap">
        <div className="section-head webinar-why">
          <span className="label">§01 — Why this matters</span>
          <h2>No one knows which careers will be &quot;safe&quot;</h2>
          <p className="lede">
            AI is changing the job market quickly, and many families feel uncertain about which majors and careers will
            still be &quot;safe&quot; in ten years. This free webinar is for families of 9th–11th grade students who want
            a better approach than guessing at the next &quot;AI-proof&quot; job, taught by a college counselor who was
            a hiring manager and product manager at various companies undergoing an AI transformation (Lyft, Headway).
          </p>
        </div>
      </div>
    </section>
  );
}

const topics = [
  "Why chasing today's \"safe\" major or career can backfire, and what the research says about the value of exploring before specializing",
  "How AI has made it cheaper and faster than ever for students to start things, and why that changes how they should explore careers",
  "A clear, easy to apply framework for exploring majors and careers",
  "Practical, low-cost ways to \"test\" a career in high school",
  "How real exploration can strengthen college applications and \"why this major\" essays",
  "How to use the same framework to decide whether a four-year college, community college, a gap year, or the trades is the right next step",
  "Simple changes in how families talk about the future that lower the pressure and keep students exploring",
];

export function YoullLearn() {
  return (
    <section className="section graph">
      <div className="wrap">
        <div className="section-head">
          <span className="label">§02 — What you&apos;ll learn</span>
          <h2>You&apos;ll learn</h2>
        </div>
        <ul className="spec webinar-topics">
          {topics.map((topic) => <li key={topic}>{topic}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function SaveYourSeat() {
  return (
    <section id="book" className="section white">
      <div className="wrap">
        <div className="section-head">
          <span className="label">§03 — Book</span>
          <h2>Save your seat</h2>
          <p className="lede">Pick a time below. You&apos;ll get a confirmation email with the details.</p>
        </div>
        <div className="webinar-booking">
          <div className="webinar-calendly-frame" role="region" aria-label="Book a time for the webinar">
            <div
              className="calendly-inline-widget webinar-calendly"
              data-url={calendlyEmbedUrl}
              title="Book a time for the webinar"
            />
          </div>
          <p className="webinar-calendly-help">
            Trouble seeing the calendar?{" "}
            <a href={calendlyUrl} target="_blank" rel="noopener">Open it in a new tab</a>.
          </p>
        </div>
        <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />
      </div>
    </section>
  );
}

export function Presenter() {
  return (
    <section id="presenter" className="section graph">
      <div className="wrap about-grid">
        <Headshot />
        <div className="about-copy">
          <span className="label">§05 — Presenter</span>
          <h2>About James Rizzo</h2>
          <div className="about-text">
            <p>
              James Rizzo is an independent college counselor who has helped students get into schools like Stanford,
              Duke, and several UCs. He is also a former group product manager and hiring manager at Lyft, Intuit, and
              Headway. In those roles he sat on hiring committees, read hundreds of resumes from college students, and
              has watched AI transform the workplace since 2022. He also volunteers as a career counselor with
              TheJobForum, where he helps laid-off workers land their next job. He draws on what he&apos;s seen
              firsthand in a fast-changing job market to help high schoolers find their way forward.
            </p>
            <p>
              His work on college essay writing has been published in the{" "}
              <a href={site.chronicleUrl}>San Francisco Chronicle</a> and featured on the MBA Waves podcast. He also
              holds a certificate in college counseling from NACAC (the National Association for College Admission
              Counseling), volunteers as a college counselor with ScholarMatch, and previously sat on the advisory
              board of Junior Achievement Northern California.
            </p>
          </div>
          <p className="presenter-contact">
            <span>James Rizzo · Independent College Counselor</span>
            <span>
              <Link href="/">launcheduconsulting.com</Link> · <a href={`mailto:${site.email}`}>{site.email}</a>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}

export function WebinarCTA() {
  return (
    <section className="cta blueprint">
      <div className="wrap">
        <span className="label">Next step</span>
        <h2>Ready to learn how to explore majors and careers in the age of AI?</h2>
        <a href="#book" className="btn btn-primary">Register →</a>
      </div>
    </section>
  );
}
