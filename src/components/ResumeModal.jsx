import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site } from "../data/site";
import { getCachedResumeSync, loadResumeBlob } from "../lib/resumeCache";
import { useOverlayBackHistory } from "../lib/useOverlayBackHistory";
import ErrorStamp from "./ErrorStamp";
import MediaLoader from "./MediaLoader";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function useSupportsInlinePdf() {
  const [inlineSupported, setInlineSupported] = useState(() => {
    if (typeof window === "undefined") return true;
    return (
      window.innerWidth >= 768 &&
      window.matchMedia("(pointer: fine)").matches
    );
  });

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const pointerQuery = window.matchMedia("(pointer: fine)");
    function sync() {
      setInlineSupported(window.innerWidth >= 768 && pointerQuery.matches);
    }
    sync();
    window.addEventListener("resize", sync);
    pointerQuery.addEventListener("change", sync);
    return () => {
      window.removeEventListener("resize", sync);
      pointerQuery.removeEventListener("change", sync);
    };
  }, []);

  return inlineSupported;
}

function ResumeQuickSheet({ pdfHref, sizeKb }) {
  const { hero, experience, education, skills, contact } = site;
  const fullName = hero.nameLines.join(" ");

  return (
    <div className="w-full h-full overflow-y-auto p-3 sm:p-5 bg-soft">
      <div className="max-w-2xl mx-auto bg-paper border-2 border-ink shadow-[4px_4px_0_#0A0A0A] p-4 sm:p-6 space-y-4">
        <div className="border-b-2 border-ink pb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink/75">
              RESUME DOSSIER // QUICK VIEW
            </p>
            <h3 className="font-display text-2xl sm:text-3xl uppercase text-ink leading-tight mt-0.5">
              {fullName}
            </h3>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-ink mt-1">
              {hero.roleLabel} &amp; {hero.secondaryRoleLabel}
            </p>
          </div>
          <span className="bg-accent border-2 border-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink">
            {sizeKb ? `PDF // ${sizeKb} KB` : "PDF READY"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] font-bold uppercase tracking-[0.06em]">
          <div className="bg-soft border-2 border-ink px-3 py-2">
            <span className="text-[9px] text-ink/70 block">EMAIL</span>
            <span className="wrap-anywhere">{contact.email}</span>
          </div>
          <div className="bg-soft border-2 border-ink px-3 py-2">
            <span className="text-[9px] text-ink/70 block">LOCATION</span>
            <span>{hero.statusChip}</span>
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink mb-1.5">
            EXPERIENCE SNAPSHOT
          </p>
          <div className="border-2 border-ink divide-y-2 divide-ink bg-paper">
            {experience.items.map((exp) => (
              <div key={exp.title} className="p-2.5 sm:p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <span className="text-xs font-bold uppercase text-ink">
                    {exp.title}
                  </span>
                  <span className="text-[10px] font-bold uppercase bg-accent border border-ink px-1.5 py-0.5">
                    {exp.duration}
                  </span>
                </div>
                <p className="text-[11px] font-bold uppercase text-ink/75 mt-0.5">
                  {exp.organization}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink mb-1.5">
            CORE TOOLS &amp; STACK
          </p>
          <div className="flex flex-wrap gap-1.5">
            {skills.design.items.slice(0, 6).map((tool) => (
              <span
                key={tool}
                className="bg-accent border border-ink px-2 py-0.5 text-[10px] font-bold uppercase text-ink"
              >
                {tool}
              </span>
            ))}
            {skills.dev.groups[0].items.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="bg-soft border border-ink px-2 py-0.5 text-[10px] font-bold uppercase text-ink"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink mb-1.5">
            EDUCATION
          </p>
          <p className="text-xs font-bold uppercase text-ink">
            {education.items[0].title} ({education.items[0].year}) •{" "}
            {education.items[1].title}, {education.items[1].subtitle} (
            {education.items[1].year})
          </p>
        </div>

        <div className="pt-1 flex flex-wrap gap-2.5">
          <a
            href={pdfHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[140px] bg-accent hover:bg-paper text-ink text-xs font-bold uppercase tracking-[0.1em] px-4 min-h-[44px] inline-flex items-center justify-center brutal-box brutal-box-interactive"
          >
            OPEN FULL PDF ↗
          </a>
          <a
            href={pdfHref}
            download="Ankit-Singh-Rawat-Resume.pdf"
            className="flex-1 min-w-[140px] bg-ink text-accent hover:bg-paper hover:text-ink text-xs font-bold uppercase tracking-[0.1em] px-4 min-h-[44px] inline-flex items-center justify-center border-2 border-ink"
          >
            DOWNLOAD PDF ↓
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ResumeModal({ isOpen, onClose, openerEl }) {
  const resumeUrl = site.resumeLink.href;
  const inlineSupported = useSupportsInlinePdf();

  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const openerRef = useRef(openerEl);
  onCloseRef.current = onClose;
  openerRef.current = openerEl;

  useOverlayBackHistory(isOpen, () => onCloseRef.current?.(), "resume");

  const [blobData, setBlobData] = useState(() => getCachedResumeSync(resumeUrl));
  const [fetchPct, setFetchPct] = useState(0);
  const [sizeKb, setSizeKb] = useState(() => getCachedResumeSync(resumeUrl)?.sizeKb || null);
  const [fetchError, setFetchError] = useState(false);
  const [iframeReady, setIframeReady] = useState(false);
  const [viewMode, setViewMode] = useState(() =>
    inlineSupported ? "pdf" : "sheet"
  );

  useLayoutEffect(() => {
    if (!isOpen) return;
    setViewMode(inlineSupported ? "pdf" : "sheet");
    const cached = getCachedResumeSync(resumeUrl);
    if (cached) {
      setBlobData(cached);
      setSizeKb(cached.sizeKb);
      setFetchPct(100);
      setFetchError(false);
    }
  }, [isOpen, inlineSupported, resumeUrl]);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    setFetchError(false);
    setIframeReady(false);

    loadResumeBlob(resumeUrl, (pct, kb) => {
      if (!active) return;
      setFetchPct(pct);
      if (kb) setSizeKb(kb);
    })
      .then((res) => {
        if (!active) return;
        setBlobData(res);
        setSizeKb(res.sizeKb);
        setFetchPct(100);
      })
      .catch(() => {
        if (!active) return;
        setFetchError(true);
      });

    return () => {
      active = false;
    };
  }, [isOpen, resumeUrl]);

  // Safety cap in case Chrome's PDF viewer skips iframe onload for a blob URL
  useEffect(() => {
    if (!isOpen || !inlineSupported || viewMode !== "pdf" || !blobData) {
      return undefined;
    }
    const timer = window.setTimeout(() => setIframeReady(true), 3500);
    return () => window.clearTimeout(timer);
  }, [isOpen, inlineSupported, viewMode, blobData]);

  // Lock body scroll & manage keyboard accessibility while open
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (openerRef.current && typeof openerRef.current.focus === "function") {
        openerRef.current.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const resolvedPdfHref = blobData?.blobUrl || resumeUrl;
  const showPdfFrame = inlineSupported && viewMode === "pdf";
  const isWaitingForPdf =
    !fetchError && (!blobData || (showPdfFrame && !iframeReady));

  const loaderSublabel = !blobData
    ? `DOWNLOADING ${fetchPct}%${sizeKb ? ` // ${sizeKb} KB` : ""}`
    : "INITIALIZING PDF SHEET";

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/70 flex items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="modal-snap w-full h-[100dvh] sm:h-[92vh] sm:max-w-5xl bg-paper brutal-box flex flex-col overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-paper border-b-2 sm:border-b-[3px] border-ink shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <p
              id="resume-modal-title"
              className="text-[11px] sm:text-xs font-bold tracking-[0.1em] uppercase text-ink"
            >
              00 / DOSSIER / RESUME.PDF
            </p>
            {sizeKb && (
              <span className="bg-soft border-2 border-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink">
                {sizeKb} KB
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {inlineSupported && (
              <button
                type="button"
                onClick={() =>
                  setViewMode((prev) => (prev === "pdf" ? "sheet" : "pdf"))
                }
                className="bg-paper hover:bg-soft text-ink text-[11px] font-bold tracking-[0.08em] uppercase px-3 min-h-[44px] inline-flex items-center border-2 border-ink cursor-pointer"
              >
                {viewMode === "pdf" ? "QUICK SHEET" : "PDF VIEW"}
              </button>
            )}

            <a
              href={resolvedPdfHref}
              download="Ankit-Singh-Rawat-Resume.pdf"
              className="bg-soft hover:bg-accent text-ink text-[11px] font-bold tracking-[0.08em] uppercase px-3 min-h-[44px] inline-flex items-center border-2 border-ink"
            >
              DOWNLOAD ↓
            </a>

            <a
              href={resolvedPdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex bg-paper hover:bg-soft text-ink text-[11px] font-bold tracking-[0.08em] uppercase px-3 min-h-[44px] items-center border-2 border-ink"
            >
              NEW TAB ↗
            </a>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="bg-accent text-ink text-xs font-bold tracking-[0.1em] uppercase px-3.5 min-h-[44px] inline-flex items-center brutal-box brutal-box-interactive cursor-pointer"
            >
              CLOSE X
            </button>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 bg-soft overflow-hidden">
          {fetchError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-5 gap-4">
              <ErrorStamp
                code="ERR // RESUME FETCH"
                message="COULD NOT PRELOAD RESUME.PDF — OPEN DIRECTLY BELOW."
                className="max-w-md"
              >
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-accent hover:bg-paper text-ink text-[11px] font-bold uppercase tracking-[0.1em] px-3.5 min-h-[44px] inline-flex items-center border-2 border-accent"
                >
                  OPEN RESUME.PDF ↗
                </a>
              </ErrorStamp>
            </div>
          ) : showPdfFrame && blobData ? (
            <iframe
              key={blobData.blobUrl}
              src={`${blobData.blobUrl}#view=FitH`}
              title="Ankit Singh Rawat — Resume PDF"
              onLoad={() => setIframeReady(true)}
              className={`w-full h-full border-0 block bg-soft ${
                isWaitingForPdf ? "opacity-0" : "opacity-100"
              }`}
            />
          ) : (
            blobData && (
              <ResumeQuickSheet pdfHref={resolvedPdfHref} sizeKb={sizeKb} />
            )
          )}

          {isWaitingForPdf && (
            <MediaLoader
              label="FETCHING DOSSIER // RESUME.PDF"
              sublabel={loaderSublabel}
            />
          )}
        </div>
      </div>
    </div>
  );
}
