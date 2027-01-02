"use client";
import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ScanEye } from "lucide-react";
import {
  Button,
  Choice,
  Field,
  Filter,
  Select,
  Slider,
  Tabs,
} from "../../../../packages/ui/controls";
import {
  Breadcrumbs,
  DisclosureMenu,
  Overlay,
  Popover,
  Tooltip,
} from "../../../../packages/ui/navigation";
import {
  CameraControls,
  Category,
  Comparison,
  DiscoveryCard,
  domains,
  Favorite,
  Feedback,
  MediaFrame,
  Price,
  Progress,
  Recommendation,
  Score,
  SeatButton,
  SectionHeading,
  Skeleton,
  ViewControls,
} from "../../../../packages/ui/content";
import { Toast } from "../../../../packages/ui/toast";
import "./preview.css";
function ContactControls() {
  const [action, setAction] = useState("");
  const [email, setEmail] = useState(""),
    [error, setError] = useState(""),
    [password, setPassword] = useState("");
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setError(
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
            ? "Email format accepted."
            : "Enter a valid email address.",
        );
      }}
    >
      <Field
        label="Email"
        type="email"
        autoComplete="off"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError("");
        }}
        error={error.startsWith("Enter") ? error : undefined}
        hint={
          error.startsWith("Email")
            ? error
            : "Use sample details in this preview."
        }
      />
      <Field label="Mobile number" type="tel" autoComplete="off" />
      <Field
        label="Verification code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        pattern="[0-9]{6}"
      />
      <Field
        label="Sample password"
        type="password"
        autoComplete="new-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint={
          password.length >= 12
            ? "Length target met."
            : "Aim for at least 12 characters."
        }
      />
      <Button type="submit" variant="primary">
        Check email format
      </Button>
      <fieldset className="pm-stack">
        <legend>Account actions</legend>
        <div className="pm-row">
          {["Continue with Google", "Explore as a guest", "Reset password"].map(
            (label) => (
              <Button
                key={label}
                onClick={() => setAction(label + " selected in this preview.")}
              >
                {label}
              </Button>
            ),
          )}
        </div>
        <p role="status">{action}</p>
      </fieldset>
    </form>
  );
}
export default function Preview() {
  const [dark, setDark] = useState(false),
    [saved, save] = useState(false),
    [cover, setCover] = useState(false),
    [query, search] = useState(""),
    [section, setSection] = useState("North"),
    [seat, pick] = useState("A2"),
    [map, setMap] = useState(true),
    [zoom, setZoom] = useState(100),
    [budget, setBudget] = useState(2000),
    [message, notify] = useState(""),
    [retry, retried] = useState(false);
  return (
    <main className="pm-preview" data-theme={dark ? "cinematic" : "ocean"}>
      <header>
        <strong className="pm-wordmark">
          <ScanEye aria-hidden />
          PickMyView
        </strong>
        <Button aria-pressed={dark} onClick={() => setDark(!dark)}>
          Cinematic Dark
        </Button>
      </header>
      <Breadcrumbs
        items={[
          { label: "Seat studio", href: "/studio" },
          { label: "Design system" },
        ]}
      />
      <div className="pm-lead">
        <div className="pm-lead-image" aria-hidden="true" />
        <div>
          <h1>Design system</h1>
          <p>
            Electric Ocean for discovery. Cinematic Dark for exploring the view.
          </p>
        </div>
        <DisclosureMenu label="Jump to section">
          <a href="#identity">Identity</a>
          <a href="#selection">Seat selection</a>
          <a href="#forms">Form controls</a>
          <a href="#feedback">Feedback</a>
        </DisclosureMenu>
      </div>
      <section id="identity">
        <SectionHeading title="Identity" />
        <div className="pm-swatches">
          {[
            "electric-blue",
            "tangerine",
            "electric-cyan",
            "pearl",
            "platinum",
            "obsidian",
            "slate",
            "midnight",
            "deep-slate",
            "glacier",
            "cloud",
            "silver",
          ].map((color) => (
            <div key={color}>
              <i style={{ background: `var(--${color})` }} />
              <small>{color.replaceAll("-", " ")}</small>
            </div>
          ))}
        </div>
        <div className="pm-type">
          <h3>Plus Jakarta Sans</h3>
          <span>Inter · body and labels</span>
          <span className="pm-number">JetBrains Mono · 0123456789</span>
        </div>
        <div className="pm-row">
          {[1, 2, 3, 4, 6, 8, 12].map((n) => (
            <span className="pm-space" key={n}>
              <i style={{ width: `var(--space-${n})` }} />
              {n * 4} px
            </span>
          ))}
        </div>
      </section>
      <section>
        <SectionHeading title="Discovery" />
        <div className="pm-columns">
          <DiscoveryCard
            title="Wankhede Stadium"
            meta="Mumbai · Cricket"
            media={
              <MediaFrame caption="Photo by Manas46951 · CC BY-SA 4.0">
                <Image
                  src="/discovery/stadium.webp"
                  alt="View across Wankhede Stadium from the stands"
                  width={1680}
                  height={1260}
                />
              </MediaFrame>
            }
          >
            <div className="pm-row">
              <Price amountMinor={140000} />
              <Favorite
                selected={saved}
                onChange={() => {
                  save(!saved);
                  notify(
                    saved ? "Removed from favorites" : "Saved to favorites",
                  );
                }}
              />
            </div>
          </DiscoveryCard>
          <div>
            <Field
              label="Search domains"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <ul className="pm-domains">
              {(Object.keys(domains) as (keyof typeof domains)[])
                .filter((d) => d.toLowerCase().includes(query.toLowerCase()))
                .map((d) => (
                  <li key={d}>
                    <Category name={d} />
                  </li>
                ))}
            </ul>
            {!Object.keys(domains).some((d) =>
              d.toLowerCase().includes(query.toLowerCase()),
            ) && <Feedback kind="empty" title="No matching domains" />}
          </div>
        </div>
      </section>
      <section id="selection">
        <SectionHeading title="Seat selection" />
        <div className="pm-columns">
          <div>
            <Select
              label="Section"
              options={["North", "East", "South"]}
              value={section}
              onChange={setSection}
            />
            <div className="pm-row">
              {["A1", "A2", "A3"].map((n) => (
                <SeatButton
                  key={n}
                  label={section + " " + n}
                  available={n !== "A1"}
                  selected={seat === n}
                  onSelect={() => pick(n)}
                >
                  {n}
                </SeatButton>
              ))}
            </div>
            <span>
              A1 unavailable · {section} {seat} selected
            </span>
            <Score value={seat === "A2" ? 86 : 77} />
            <ViewControls map={map} onChange={setMap} />
            <p>
              {map ? "2D map" : "3D camera"} control preview · zoom {zoom}%
            </p>
            <CameraControls
              onZoom={(d) =>
                setZoom((z) => Math.max(50, Math.min(200, z + d * 10)))
              }
              onReset={() => setZoom(100)}
            />
          </div>
          <div>
            <Comparison>
              <p>Seat A2 · 86/100</p>
              <p>Seat A3 · 77/100</p>
            </Comparison>
            <Recommendation
              reason="A2 has the higher estimated visibility at the same sample price."
              source="Demo comparison · illustrative geometry"
            />
          </div>
        </div>
      </section>
      <section id="forms">
        <SectionHeading title="Forms and actions" />
        <Tabs
          label="Control groups"
          items={[
            {
              label: "Preferences",
              panel: (
                <div className="pm-stack">
                  <Filter
                    label="Covered seats"
                    selected={cover}
                    onChange={() => setCover(!cover)}
                  />
                  <Choice label="Prefer an aisle" />
                  <Choice
                    label="Show budget"
                    kind="switch"
                    checked={budget > 0}
                    onChange={(e) => setBudget(e.target.checked ? 2000 : 0)}
                  />
                  {budget > 0 && (
                    <Slider
                      label="Budget in rupees"
                      value={budget}
                      min={1}
                      max={5000}
                      onChange={setBudget}
                    />
                  )}
                  <fieldset>
                    <legend>Seat position</legend>
                    <Choice
                      label="Window"
                      kind="radio"
                      name="position"
                      defaultChecked
                    />
                    <Choice label="Aisle" kind="radio" name="position" />
                  </fieldset>
                </div>
              ),
            },
            { label: "Account fields", panel: <ContactControls /> },
          ]}
        />
        <div className="pm-row">
          <Overlay label="Open dialog" title="Selection summary">
            <p>
              {section} {seat} · illustrative seat
            </p>
          </Overlay>
          <Overlay label="Open drawer" title="Viewing preferences" drawer>
            <Choice
              label="Covered seats"
              checked={cover}
              onChange={(e) => setCover(e.target.checked)}
            />
          </Overlay>
          <Popover label="Price details">
            <Price amountMinor={140000} /> per demo seat
          </Popover>
          <Tooltip
            label="About visibility"
            text="Estimates use pitch angle, distance and obstructions."
          />
        </div>
      </section>
      <section id="feedback">
        <SectionHeading title="Feedback">
          Preview a notification with your device motion preference.
        </SectionHeading>
        <div className="pm-stack">
          <Skeleton label="Loading venue preview" />
          <Progress label="Preview loading" value={60} />
          <Feedback kind="offline" title="Offline">
            Your selected seat is still visible.
          </Feedback>
          <Feedback kind="unavailable" title="Provider unavailable" />
          <Feedback
            kind={retry ? "success" : "error"}
            title={retry ? "Preview restored" : "Preview interrupted"}
            retry={retry ? undefined : () => retried(true)}
          />
          <Button
            variant="primary"
            onClick={() => notify("Preferences saved in this preview")}
          >
            Preview notification <ArrowRight size={16} />
          </Button>
          <Button disabled>Provider unavailable</Button>
        </div>
      </section>
      <Toast message={message} dismiss={() => notify("")} />
    </main>
  );
}
