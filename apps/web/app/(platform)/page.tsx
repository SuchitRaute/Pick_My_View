import Image from "next/image";
import {
  ArrowRight,
  Armchair,
  ChevronRight,
  MapPin,
  ScanEye,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Cards,
  DomainNav,
  SearchForm,
  StudioAction,
} from "../../features/platform/Explore";
import { catalogue } from "../../features/platform/catalogue";
export default function Home() {
  return (
    <main id="content" className="wrap discover-home">
      <DomainNav />
      <section className="stadium-hero">
        <Image
          src="/discovery/stadium.webp"
          alt="View across Wankhede Stadium from the spectator stands"
          fill
          sizes="(max-width: 1300px) 100vw, 1280px"
          loading="eager"
          fetchPriority="high"
        />
        <div className="hero-copy">
          <span className="hero-location">
            <MapPin size={15} /> Wankhede Stadium, Mumbai
          </span>
          <h1>
            See the view
            <br />
            from your seat.
          </h1>
          <p>
            Step into the stands, compare sightlines and find your spot before
            you book.
          </p>
          <StudioAction />
        </div>
        <span className="hero-note">
          Venue photograph · Illustrative seat studio
        </span>
      </section>
      <SearchForm />
      <section className="discover-section">
        <div className="section-line">
          <div>
            <h2>Featured experiences</h2>
            <p>Explore this selection from our demo catalogue.</p>
          </div>
          <a href="/discover">
            View all <ArrowRight size={16} />
          </a>
        </div>
        <Cards items={catalogue.slice(0, 3)} />
      </section>
      <section className="studio-intro" data-theme="cinematic">
        <div>
          <span className="studio-symbol">
            <ScanEye />
          </span>
          <h2>Inside the seat studio</h2>
          <p>
            Move from a 2D stand map to an eye-level 3D study. Pin two seats to
            compare the same part of the pitch.
          </p>
          <a href="/studio">
            Try the Wankhede demo <ArrowRight size={16} />
          </a>
        </div>
        <div>
          <Armchair />
          <h3>Seat Visibility Score</h3>
          <p>
            See how angle, distance and modelled obstructions shape an
            illustrative score.
          </p>
          <Sparkles />
          <h3>Seat recommendations</h3>
          <p>
            Try a sample budget or shade preference. The AI interface previews
            suggestions from fixture rules and explains each match.
          </p>
        </div>
      </section>
      <section className="discover-section">
        <div className="section-line">
          <div>
            <h2>Trending in Indian cricket</h2>
            <a href="/cricket">Browse cricket fixtures</a>
            <p>A curated demo collection across three cricket cities.</p>
          </div>
        </div>
        <div className="trend-list">
          {[catalogue[0], catalogue[3], catalogue[4]].map((e) => (
            <a key={e.id} href={"/experiences/" + e.id}>
              <MapPin size={19} />
              <span>
                <strong>{e.city}</strong>
                <small>
                  {e.id === "wankhede" ? "Wankhede Stadium" : e.title}
                </small>
              </span>
              <ChevronRight size={18} />
            </a>
          ))}
        </div>
      </section>
      <div className="trust-strip">
        <ShieldCheck />
        <div>
          <h3>Know where your booking goes</h3>
          <p>
            This demo takes no payments. The planned booking journey continues
            with an authorized provider.
          </p>
        </div>
        <a href="/help">How it works</a>
      </div>
    </main>
  );
}
