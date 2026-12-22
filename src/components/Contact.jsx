import { useEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { useInView } from "../lib/useInView";
import { useStudioClock } from "../lib/useStudioClock";
import { prefetchResume } from "../lib/resumeCache";
import ScrambleTitle from "./ScrambleTitle";
import StudioClockBadge from "./StudioClockBadge";
import ErrorStamp from "./ErrorStamp";

const CUSTOM_TOPIC_KEY = "__CUSTOM__";

function isExternalUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value);
}

function buildDispatchTicket({ topic, stamp, note }) {
  const messageText =
    note ||
    `Hi Ankit,\n\nI saw your portfolio and would like to connect regarding ${
      topic || "a project / role"
    }.`;

  return [
    "========================================",
    "[ ANKIT SINGH RAWAT // STUDIO DISPATCH ]",
    "========================================",
    `> TOPIC   : ${topic || "GENERAL INQUIRY"}`,
    `> STAMP   : ${stamp}`,
    "> ORIGIN  : PORTFOLIO DISPATCH DESK",
    "----------------------------------------",
    "BRIEF:",
    messageText,
    "========================================",
  ].join("\n");
}

function MailIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="2" y="4" width="20" height="16" />
      <polyline points="2,4 12,13 22,4" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="9" y="9" width="13" height="13" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export default function Contact({ onOpenResume, externalTopicReq }) {
  const { number, title, eyebrow, email, topics = [], linkedin, github } =
    site.contact;
  const { statusChip } = site.hero;
  const { resumeLink } = site;
  const [sectionRef, isVisible] = useInView();
  const clock = useStudioClock();
  const customInputRef = useRef(null);
  const feedbackTimerRef = useRef(null);
  const mailProbeCleanupRef = useRef(null);

  const [selectedTopic, setSelectedTopic] = useState(topics[0] || "DESIGN WORK");
  const [customTopic, setCustomTopic] = useState("");
  const [note, setNote] = useState("");
  const [copiedMode, setCopiedMode] = useState(""); // "" | "email" | "brief"
  const [dispatchedVia, setDispatchedVia] = useState(""); // "" | "CHECKING_MAIL" | "MAIL_OPENED" | "GMAIL"
  const [dispatchError, setDispatchError] = useState(null);

  useEffect(() => {
    if (!externalTopicReq?.topic) return;
    setSelectedTopic(externalTopicReq.topic);
    setDispatchError(null);
  }, [externalTopicReq]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      if (mailProbeCleanupRef.current) {
        mailProbeCleanupRef.current();
      }
    };
  }, []);

  const isCustomMode = selectedTopic === CUSTOM_TOPIC_KEY;
  const trimmedCustom = customTopic.trim().toUpperCase();
  const resolvedTopic = isCustomMode ? trimmedCustom : selectedTopic;
  const trimmedNote = note.trim();
  const liveStamp = `${clock.weekday} ${clock.day} ${clock.month} ${clock.year} • ${clock.hour}:${clock.minute} IST`;

  const emailSubject = `[ANKIT PORTFOLIO] ${resolvedTopic || "INQUIRY"}`;
  const emailBody = buildDispatchTicket({
    topic: resolvedTopic,
    stamp: liveStamp,
    note: trimmedNote,
  });

  const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(emailBody)}`;

  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    email
  )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
    emailBody
  )}`;

  function scheduleClearFeedback() {
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setCopiedMode("");
      setDispatchedVia("");
    }, 2400);
  }

  function validateCustomTopicIfActive() {
    if (isCustomMode && !trimmedCustom) {
      setDispatchedVia("");
      setCopiedMode("");
      setDispatchError({
        key: Date.now(),
        code: "ERR // CUSTOM TOPIC",
        message: "TYPE WHAT YOU NEED IN THE CUSTOM TOPIC BOX FIRST.",
      });
      customInputRef.current?.focus();
      return false;
    }
    return true;
  }

  function handleSelectCustomMode() {
    const next = isCustomMode ? "" : CUSTOM_TOPIC_KEY;
    setSelectedTopic(next);
    setDispatchError(null);
    if (next === CUSTOM_TOPIC_KEY) {
      window.requestAnimationFrame(() => {
        customInputRef.current?.focus();
      });
    }
  }

  function clearMailProbe() {
    if (mailProbeCleanupRef.current) {
      mailProbeCleanupRef.current();
      mailProbeCleanupRef.current = null;
    }
  }

  function startMailClientProbe() {
    clearMailProbe();

    const onBlur = () => finish(true);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") finish(true);
    };
    const timer = window.setTimeout(() => {
      const opened = !document.hasFocus() || document.visibilityState === "hidden";
      finish(opened);
    }, 900);

    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      mailProbeCleanupRef.current = null;
    }

    function finish(opened) {
      cleanup();
      if (opened) {
        setDispatchedVia("MAIL_OPENED");
        scheduleClearFeedback();
      } else {
        setDispatchedVia("");
        setDispatchError({
          key: Date.now(),
          code: "ERR // NO MAIL APP DETECTED",
          message:
            "NO DEFAULT EMAIL APP FOUND ON THIS DEVICE. OPEN GMAIL WEB OR COPY YOUR TICKET INSTEAD.",
          showMailFallback: true,
        });
      }
    }

    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);
    mailProbeCleanupRef.current = cleanup;
  }

  function handleDispatchClick(channel, event) {
    if (!validateCustomTopicIfActive()) {
      event.preventDefault();
      return;
    }
    setDispatchError(null);
    setCopiedMode("");
    if (channel === "MAIL") {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
      setDispatchedVia("CHECKING_MAIL");
      startMailClientProbe();
      return;
    }
    clearMailProbe();
    setDispatchedVia("GMAIL");
    scheduleClearFeedback();
  }

  async function writeClipboard(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const input = document.createElement("textarea");
    input.value = text;
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return ok;
  }

  async function handleCopyEmail() {
    clearMailProbe();
    setDispatchError(null);
    setDispatchedVia("");
    try {
      const ok = await writeClipboard(email);
      if (!ok) throw new Error("Clipboard failed");
      setCopiedMode("email");
      scheduleClearFeedback();
    } catch {
      setCopiedMode("");
      setDispatchError({
        key: Date.now(),
        code: "ERR // CLIPBOARD BLOCKED",
        message: "COPY FAILED — USE SEND EMAIL OR OPEN IN GMAIL INSTEAD.",
      });
    }
  }

  async function handleCopyBrief() {
    if (!validateCustomTopicIfActive()) return;
    if (!resolvedTopic && !trimmedNote) {
      setDispatchError({
        key: Date.now(),
        code: "ERR // EMPTY BRIEF",
        message: "PICK A TOPIC OR WRITE A SHORT NOTE BEFORE COPYING.",
      });
      return;
    }
    clearMailProbe();
    setDispatchError(null);
    setDispatchedVia("");
    try {
      const payload = `TO: ${email}\nSUBJECT: ${emailSubject}\n\n${emailBody}`;
      const ok = await writeClipboard(payload);
      if (!ok) throw new Error("Clipboard failed");
      setCopiedMode("brief");
      scheduleClearFeedback();
    } catch {
      setDispatchError({
        key: Date.now(),
        code: "ERR // CLIPBOARD BLOCKED",
        message: "COPY FAILED — CLICK SEND EMAIL OR GMAIL INSTEAD.",
      });
    }
  }

  const actionRowLinkClass =
    "text-ink text-xs font-bold uppercase tracking-[0.1em] px-3.5 min-w-[96px] min-h-[44px] inline-flex items-center justify-center border-2 border-ink shrink-0";

  const previewBadgeLabel =
    dispatchedVia === "CHECKING_MAIL"
      ? "CHECKING MAIL APP..."
      : dispatchedVia === "MAIL_OPENED"
        ? "MAIL APP OPENED ✓"
        : dispatchedVia === "GMAIL"
          ? "OPENING GMAIL ↗"
          : dispatchError?.showMailFallback
            ? "NO MAIL APP // USE GMAIL ↗"
            : "READY FOR GMAIL";

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
    >
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <h2 className="font-display uppercase text-ink leading-none text-[clamp(2rem,5vw,3.5rem)] wrap-anywhere">
            <ScrambleTitle text={`${number} — ${title}`} active={isVisible} />
          </h2>
          <span className="bg-paper border-2 border-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-ink wrap-anywhere">
            {statusChip}
          </span>
        </div>
        <div
          aria-hidden="true"
          className={`border-b-2 sm:border-b-[3px] border-ink reveal-line ${
            isVisible ? "is-visible" : ""
          }`}
        />
      </div>

      <div
        className={`bg-paper brutal-box overflow-hidden reveal-block ${
          isVisible ? "is-visible" : ""
        }`}
      >
        <div className="bg-accent border-b-2 sm:border-b-[3px] border-ink px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink inline-flex items-center gap-2">
            <MailIcon />
            <span>{eyebrow}</span>
          </span>
          <StudioClockBadge compact />
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 items-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink mb-1.5">
              DIRECT EMAIL
            </p>
            <a
              href={mailtoUrl}
              onClick={(e) => handleDispatchClick("MAIL", e)}
              className="font-display uppercase text-ink text-[clamp(1.25rem,3.2vw,2.25rem)] leading-tight inline-flex items-center min-h-[44px] wrap-anywhere hover:bg-accent px-1 -mx-1"
            >
              {email}
            </a>

            {/* Interactive Topic Selector + Custom OTHER + */}
            {topics.length > 0 && (
              <div className="mt-4">
                <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-ink mb-2">
                  01 // SELECT TOPIC
                </p>
                <div
                  role="group"
                  aria-label="Select inquiry topic"
                  className="flex flex-wrap gap-2"
                >
                  {topics.map((topic) => {
                    const active = selectedTopic === topic;
                    return (
                      <button
                        key={topic}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setSelectedTopic(active ? "" : topic);
                          if (dispatchError) setDispatchError(null);
                        }}
                        className={`tab-wipe px-3 min-h-[44px] border-2 border-ink text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer ${
                          active
                            ? "is-active bg-accent text-ink shadow-[2px_2px_0_#0A0A0A]"
                            : "bg-paper hover:bg-soft text-ink"
                        }`}
                      >
                        {topic}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    aria-pressed={isCustomMode}
                    onClick={handleSelectCustomMode}
                    className={`tab-wipe px-3 min-h-[44px] border-2 border-ink text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer ${
                      isCustomMode
                        ? "is-active bg-accent text-ink shadow-[2px_2px_0_#0A0A0A]"
                        : "bg-paper hover:bg-soft text-ink"
                    }`}
                  >
                    OTHER +
                  </button>
                </div>

                {isCustomMode && (
                  <div className="mt-3">
                    <label
                      htmlFor="contact-custom-topic"
                      className="block text-[10px] font-bold uppercase tracking-[0.12em] text-ink mb-1"
                    >
                      01B // CUSTOM TOPIC
                    </label>
                    <input
                      ref={customInputRef}
                      id="contact-custom-topic"
                      type="text"
                      maxLength={48}
                      value={customTopic}
                      onChange={(e) => {
                        setCustomTopic(e.target.value);
                        if (dispatchError) setDispatchError(null);
                      }}
                      placeholder="E.G. YOUTUBE THUMBNAILS, VIDEO EDIT, UI/UX..."
                      className="w-full border-2 border-ink bg-paper focus:bg-accent px-3 min-h-[44px] text-xs font-bold uppercase tracking-[0.06em] text-ink placeholder:text-ink/50"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Quick Note Composer */}
            <div className="mt-4">
              <label
                htmlFor="contact-brief-note"
                className="block text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] text-ink mb-1.5"
              >
                02 // QUICK BRIEF (OPTIONAL)
              </label>
              <textarea
                id="contact-brief-note"
                rows={2}
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (dispatchError) setDispatchError(null);
                }}
                placeholder="TELL ME ABOUT YOUR PROJECT, TIMELINE OR ROLE..."
                className="w-full border-2 border-ink bg-paper focus:bg-accent p-3 text-xs font-bold uppercase tracking-[0.04em] text-ink placeholder:text-ink/50 resize-y min-h-[68px]"
              />
            </div>

            {/* Live Studio Dispatch Stub Preview */}
            <div
              className="mt-4 border-2 border-ink bg-soft"
              aria-label="Live email dispatch ticket preview"
            >
              <div className="bg-ink text-paper px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.12em]">
                <span>03 // STUDIO DISPATCH TICKET</span>
                <span
                  className={`px-1.5 py-0.5 ${
                    dispatchedVia
                      ? "bg-accent text-ink"
                      : "bg-paper text-ink"
                  }`}
                >
                  {previewBadgeLabel}
                </span>
              </div>
              <div className="px-3 py-2.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] text-ink space-y-1.5 leading-snug">
                <p className="wrap-anywhere">
                  <span className="inline-block bg-accent px-1.5 py-0.5 mr-2 border border-ink leading-none">
                    SUBJ
                  </span>
                  {emailSubject}
                </p>
                <p className="wrap-anywhere">
                  <span className="inline-block bg-paper px-1.5 py-0.5 mr-2 border border-ink leading-none">
                    STAMP
                  </span>
                  {liveStamp}
                </p>
                <p className="line-clamp-2 opacity-90 wrap-anywhere">
                  <span className="inline-block bg-paper px-1.5 py-0.5 mr-2 border border-ink leading-none">
                    BRIEF
                  </span>
                  {trimmedNote ||
                    `CONNECTING REGARDING ${
                      resolvedTopic || "A PROJECT / ROLE"
                    }`}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={mailtoUrl}
                onClick={(e) => handleDispatchClick("MAIL", e)}
                className="bg-accent text-ink text-xs font-bold tracking-[0.12em] uppercase px-5 min-h-[44px] inline-flex items-center gap-2 brutal-box brutal-box-interactive"
              >
                <MailIcon />
                <span>SEND EMAIL ↗</span>
              </a>

              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => handleDispatchClick("GMAIL", e)}
                className="bg-soft hover:bg-accent text-ink text-xs font-bold tracking-[0.12em] uppercase px-4 min-h-[44px] inline-flex items-center gap-2 brutal-box brutal-box-interactive"
              >
                <span>GMAIL ↗</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-live="polite"
                className={`text-ink text-xs font-bold tracking-[0.12em] uppercase px-4 min-h-[44px] inline-flex items-center gap-2 brutal-box brutal-box-interactive cursor-pointer ${
                  copiedMode === "email" ? "bg-accent" : "bg-paper hover:bg-soft"
                }`}
              >
                <CopyIcon />
                <span>
                  {copiedMode === "email" ? "EMAIL COPIED ✓" : "COPY EMAIL"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyBrief}
                aria-live="polite"
                className={`text-ink text-xs font-bold tracking-[0.12em] uppercase px-4 min-h-[44px] inline-flex items-center gap-2 brutal-box brutal-box-interactive cursor-pointer ${
                  copiedMode === "brief" ? "bg-accent" : "bg-paper hover:bg-soft"
                }`}
              >
                <span>
                  {copiedMode === "brief" ? "BRIEF COPIED ✓" : "COPY BRIEF"}
                </span>
              </button>
            </div>

            {dispatchedVia && (
              <div
                role="status"
                className="mt-4 bg-ink text-accent border-2 border-accent px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] shadow-[3px_3px_0_#FFE600]"
              >
                {dispatchedVia === "CHECKING_MAIL"
                  ? "CHECKING SYSTEM MAIL HANDLER..."
                  : dispatchedVia === "MAIL_OPENED"
                    ? "DISPATCH STAMPED // HANDED OFF TO MAIL APP ✓"
                    : "DISPATCH STAMPED // OPENING GMAIL WITH GRAPHIC TICKET ↗"}
              </div>
            )}

            {copiedMode && (
              <div
                role="status"
                className="mt-4 bg-ink text-accent border-2 border-accent px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] shadow-[3px_3px_0_#FFE600]"
              >
                DISPATCH READY // {copiedMode.toUpperCase()} COPIED TO CLIPBOARD ✓
              </div>
            )}

            {dispatchError && (
              <ErrorStamp
                key={dispatchError.key}
                code={dispatchError.code}
                message={dispatchError.message}
                compact
                className="mt-4"
              >
                {dispatchError.showMailFallback && (
                  <>
                    <a
                      href={gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => handleDispatchClick("GMAIL", e)}
                      className="bg-accent hover:bg-paper text-ink text-[11px] font-bold uppercase tracking-[0.1em] px-3 min-h-[44px] inline-flex items-center border-2 border-accent"
                    >
                      OPEN GMAIL ↗
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="bg-paper hover:bg-soft text-ink text-[11px] font-bold uppercase tracking-[0.1em] px-3 min-h-[44px] inline-flex items-center border-2 border-paper cursor-pointer"
                    >
                      COPY BRIEF
                    </button>
                  </>
                )}
              </ErrorStamp>
            )}
          </div>

          <div className="border-2 border-ink divide-y-2 divide-ink">
            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-paper">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink">
                {linkedin.label}
              </span>
              {isExternalUrl(linkedin.url) ? (
                <a
                  href={linkedin.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`bg-soft hover:bg-accent ${actionRowLinkClass}`}
                >
                  OPEN ↗
                </a>
              ) : (
                <span className="text-xs font-bold text-ink">
                  {linkedin.url}
                </span>
              )}
            </div>

            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-paper">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink">
                {github.label}
              </span>
              {isExternalUrl(github.url) ? (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`bg-soft hover:bg-accent ${actionRowLinkClass}`}
                >
                  OPEN ↗
                </a>
              ) : (
                <span className="bg-soft border-2 border-ink px-3 py-1.5 text-[11px] font-bold text-ink">
                  {github.url}
                </span>
              )}
            </div>

            <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-paper">
              <span className="text-xs font-bold uppercase tracking-[0.1em] text-ink">
                {resumeLink.label}
              </span>
              <button
                type="button"
                onMouseEnter={() => prefetchResume(resumeLink.href)}
                onFocus={() => prefetchResume(resumeLink.href)}
                onClick={(e) => onOpenResume?.(e.currentTarget)}
                className={`bg-accent hover:bg-soft cursor-pointer ${actionRowLinkClass}`}
              >
                PDF ↗
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
