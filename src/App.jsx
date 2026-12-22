import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "./data/site";
import { prefetchResume } from "./lib/resumeCache";
import Loader from "./components/Loader";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import WorkGrid from "./components/WorkGrid";
import MotionGrid from "./components/MotionGrid";
import About from "./components/About";
import Skills from "./components/Skills";
import Experience from "./components/Experience";
import Education from "./components/Education";
import AlsoBuilt from "./components/AlsoBuilt";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import StudioGuides from "./components/StudioGuides";
import CrosshairCursor from "./components/CrosshairCursor";
import MobileDock from "./components/MobileDock";
import ResumeModal from "./components/ResumeModal";
import Services from "./components/Services";
import ClickReticle from "./components/ClickReticle";

export default function App() {
  const [heroReady, setHeroReady] = useState(false);
  const [guidesOn, setGuidesOn] = useState(false);
  const [workFilterReq, setWorkFilterReq] = useState(null);
  const [motionFilterReq, setMotionFilterReq] = useState(null);
  const [contactTopicReq, setContactTopicReq] = useState(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeOpenerEl, setResumeOpenerEl] = useState(null);
  const prevHashRef = useRef(
    typeof window !== "undefined" ? window.location.hash : ""
  );

  const handleLoaderComplete = useCallback(() => setHeroReady(true), []);

  const handleOpenResume = useCallback((opener) => {
    setResumeOpenerEl(opener || null);
    setResumeOpen(true);
  }, []);

  useEffect(() => {
    if (!heroReady) return undefined;
    const timer = window.setTimeout(() => {
      prefetchResume(site.resumeLink.href);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [heroReady]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    function handleHashPop() {
      const nextHash = window.location.hash;
      const hashChanged = nextHash !== prevHashRef.current;
      prevHashRef.current = nextHash;

      // Only scroll on back/forward if the URL section hash itself changed;
      // closing a modal leaves the user cleanly at their current scroll offset.
      if (!hashChanged) return;

      const targetId = nextHash.replace(/^#/, "") || "top";
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        targetEl.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
      }
    }

    function handleHashChange() {
      prevHashRef.current = window.location.hash;
    }

    window.addEventListener("popstate", handleHashPop);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("popstate", handleHashPop);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const handleJumpSection = useCallback((sectionId, filter) => {
    const nonce = Date.now();
    if (sectionId === "work" && filter) {
      setWorkFilterReq({ filter, nonce });
    } else if (sectionId === "motion" && filter) {
      setMotionFilterReq({ filter, nonce });
    } else if (sectionId === "contact" && filter) {
      setContactTopicReq({ topic: filter, nonce });
    }

    const nextHash = `#${sectionId}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({ sectionHash: sectionId }, "", nextHash);
      prevHashRef.current = nextHash;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <Loader onComplete={handleLoaderComplete} />
      <StudioGuides visible={guidesOn} />
      <CrosshairCursor />
      <ClickReticle />
      <Nav
        guidesOn={guidesOn}
        onToggleGuides={() => setGuidesOn((prev) => !prev)}
        onOpenResume={handleOpenResume}
      />
      <main className="flex-1">
        <Hero
          ready={heroReady}
          onBookFreelance={(topic) => handleJumpSection("contact", topic)}
        />
        <Marquee onJumpSection={handleJumpSection} />
        <WorkGrid externalFilter={workFilterReq} />
        <MotionGrid externalFilter={motionFilterReq} />
        <About />
        <Skills onJumpSection={handleJumpSection} />
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-8 items-start">
          <Experience />
          <Education />
        </div>
        <AlsoBuilt />
        <Services
          onBookService={(topic) => handleJumpSection("contact", topic)}
        />
        <Contact
          onOpenResume={handleOpenResume}
          externalTopicReq={contactTopicReq}
        />
      </main>
      <Footer />
      <MobileDock />
      <ResumeModal
        isOpen={resumeOpen}
        onClose={() => setResumeOpen(false)}
        openerEl={resumeOpenerEl}
      />
    </div>
  );
}
