import Link from "next/link";
import { Headshot } from "@/components/Sections";
import { site } from "@/lib/site";
import WebinarBooking from "@/components/WebinarBooking";

// Edit the schedule in one place; it is reused in the hero and the closing section.
export const SCHEDULE = "Tuesdays 7 PM PT or Saturdays 10 AM PT";

const iconProps = {
  className: "webinar-meta-icon",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

export function WebinarHero() {
  return (
    <section className="hero webinar-hero blueprint">
      <div className="wrap webinar-hero-grid">
        <div className="webinar-hero-copy">
          <span className="hero-tag">FREE LIVE WEBINAR · FOR FAMILIES OF 9TH–12TH GRADERS</span>
          <h1>Choosing a College and Major in the <em>Age of AI</em></h1>
          <p className="webinar-subhead">
            No one knows which majors will be &quot;safe&quot; in ten years. In one hour, you&apos;ll learn a simple
            way to help your teen choose anyway.
          </p>
          <ul className="webinar-meta">
            <li>
              <svg {...iconProps}><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
              <span>{SCHEDULE}</span>
            </li>
            <li>
              <svg {...iconProps}><rect x="3" y="7" width="12" height="10" rx="1" /><path d="M15 10l6-3v10l-6-3z" /></svg>
              <span>1 hour, live online</span>
            </li>
            <li>
              <svg {...iconProps}><path d="M3 12l9-9h8v8l-9 9z" /><circle cx="16.5" cy="7.5" r="1" /></svg>
              <span>Free</span>
            </li>
          </ul>
          <div className="btn-row webinar-hero-cta" data-webinar-hero-cta="true">
            <a href="#book" className="btn btn-primary">Save my free seat →</a>
          </div>
          <div className="webinar-byline">
            {site.headshot && (
              <img
                src={site.headshot}
                alt="James Rizzo"
                width="44"
                height="44"
                className="webinar-byline-photo"
              />
            )}
            <p>Led by James Rizzo, college counselor and former hiring manager at Lyft, Intuit and Headway</p>
          </div>
        </div>

        <div id="book" className="webinar-book-card">
          <span className="corner tl" aria-hidden="true" />
          <span className="corner tr" aria-hidden="true" />
          <span className="corner bl" aria-hidden="true" />
          <span className="corner br" aria-hidden="true" />
          <div className="webinar-book-head">
            <h2>Pick a time</h2>
            <p className="webinar-book-sub">
              Times appear in your time zone. You&apos;ll get a confirmation email with the details.
            </p>
          </div>
          <WebinarBooking />
        </div>
      </div>
    </section>
  );
}

const audience = [
  "Your teen is deciding between majors or undecided",
  "Your teen has too many ideas and can't pick one",
  "You're worried about choosing a major or career that AI could make obsolete",
];

export function WebinarAudience() {
  return (
    <section className="section white">
      <div className="wrap">
        <div className="section-head webinar-audience-head">
          <span className="label">§01 — Who it&apos;s for</span>
          <h2>You don&apos;t need to predict the future</h2>
          <p className="lede">
            &quot;Learn to code&quot; used to be the safe bet. Today, computer science and computer engineering
            grads have some of the highest unemployment rates among recent college graduates. So this isn&apos;t
            another list of &quot;AI-proof&quot; majors. It&apos;s a method your teen can use now and for the rest of
            their life.
          </p>
        </div>
        <div className="webinar-fit">
          <p className="webinar-fit-lead">This webinar is for you if:</p>
          <ul className="spec webinar-fit-list">
            {audience.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

const learnItems = [
  "Why chasing today's \"safe\" major can backfire",
  "A simple framework for exploring majors and careers",
  "Low-cost ways to test a career in high school, and how AI makes them easier",
  "How real exploration can strengthen college applications",
  "How to weigh a four-year college, community college, a gap year or the trades",
  "How to talk about the future with less pressure at home",
];

export function WebinarLearn() {
  return (
    <section className="section graph">
      <div className="wrap">
        <div className="section-head">
          <span className="label">§02 — What you&apos;ll learn</span>
          <h2>In one hour, you&apos;ll learn</h2>
        </div>
        <ul className="spec webinar-learn-grid">
          {learnItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <div className="btn-row webinar-learn-cta">
          <a href="#book" className="btn btn-primary">Save my free seat →</a>
        </div>
      </div>
    </section>
  );
}

export function Presenter() {
  return (
    <section id="presenter" className="section white">
      <div className="wrap about-grid">
        <Headshot />
        <div className="about-copy">
          <span className="label">§03 — Presenter</span>
          <h2>About James Rizzo</h2>
          <div className="about-text">
            <p>
              James Rizzo is an independent college counselor who has helped students get into schools like
              Stanford, Duke, and several UCs. He is also a former hiring manager at Lyft, Intuit, and Headway,
              where he sat on hiring committees and read hundreds of resumes from college students. He volunteers
              as a career counselor with TheJobForum, where he helps laid-off workers land their next job.
            </p>
            <p>
              His work on college essay writing has been published in the{" "}
              <a href={site.chronicleUrl}>San Francisco Chronicle</a> and featured on the{" "}
              <a href={site.mbaWavesUrl}>MBA Waves podcast</a>. He also holds a certificate in college counseling
              from NACAC (the National Association for College Admission Counseling).
            </p>
          </div>
          <p className="presenter-contact">
            <span>James Rizzo · Independent College Counselor</span>
            <span className="presenter-contact-links">
              <Link href="/">launcheduconsulting.com</Link>
              <span className="presenter-contact-sep" aria-hidden="true">·</span>
              <a href={`mailto:${site.email}`}>{site.email}</a>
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
        <h2>Help your teen take the first step</h2>
        <p className="webinar-cta-meta">Free · 1 hour · {SCHEDULE}</p>
        <a href="#book" className="btn btn-primary">Save my free seat →</a>
      </div>
    </section>
  );
}
