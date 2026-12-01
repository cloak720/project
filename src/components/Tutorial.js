import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { homePathFor } from "../lib/auth";
import { TUTORIAL, getTutorialStatus, setTutorialStatus, tutorialSteps } from "../lib/tutorial";
import { useSession, useToast } from "../context/AppContext";
import { HeroScene } from "./art/Scenes";

const TutorialContext = createContext({ active: false, start: () => {} });

/** const { start } = useTutorial(); */
export const useTutorial = () => useContext(TutorialContext);

const GAP = 14;
const PAD = 8;
const EDGE = 12;
const PHONE = 640;
const FIND_TIMEOUT = 1500; // How long to wait for a page to load before showing a step without its target.

/** The same control can exist twice (header and phone tab bar); point at the one on screen. */
const findTarget = (name) =>
  Array.from(document.querySelectorAll(`[data-tour="${name}"]`)).find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });

/** True when the target is off screen or tucked behind the sticky header or the phone tab bar. */
const isHidden = (el) => {
  if (el.closest(".masthead, .tabbar")) return false;
  const r = el.getBoundingClientRect();
  const top = document.querySelector(".masthead")?.getBoundingClientRect().bottom || 0;
  const bottom = document.querySelector(".tabbar")?.getBoundingClientRect().top || window.innerHeight;
  return r.top < top || r.bottom > bottom;
};

/** The target's box, padded and clipped to the window. */
const boxOf = (el) => {
  const r = el.getBoundingClientRect();
  const top = Math.max(r.top - PAD, 4);
  const left = Math.max(r.left - PAD, 4);
  // On phones a tall target is shown from its top, leaving room for the card underneath.
  const tallest = window.innerWidth <= PHONE ? r.top + window.innerHeight * 0.42 : Infinity;
  const bottom = Math.min(r.bottom + PAD, window.innerHeight - 4, tallest);
  const right = Math.min(r.right + PAD, document.documentElement.clientWidth - 4);
  return bottom > top && right > left ? { top, left, width: right - left, height: bottom - top } : null;
};

const sameBox = (a, b) =>
  a === b || (a && b && ["top", "left", "width", "height"].every((k) => Math.abs(a[k] - b[k]) < 0.5));

/** Where the card goes: beside the target wherever it fits, docked to an edge on phones. */
const placeCard = (box, card) => {
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const clampX = (x) => Math.max(EDGE, Math.min(x, vw - card.width - EDGE));
  const clampY = (y) => Math.max(EDGE, Math.min(y, vh - card.height - EDGE));
  if (!box) return { top: clampY((vh - card.height) / 2), left: clampX((vw - card.width) / 2) };

  const bottom = box.top + box.height;
  const right = box.left + box.width;
  if (vw <= PHONE) return { left: EDGE, top: vh - bottom >= box.top ? clampY(vh) : EDGE };
  if (vh - bottom >= card.height + GAP + EDGE) return { top: bottom + GAP, left: clampX(box.left) };
  if (box.top >= card.height + GAP + EDGE) return { top: box.top - card.height - GAP, left: clampX(box.left) };
  if (vw - right >= card.width + GAP + EDGE) return { top: clampY(box.top), left: right + GAP };
  if (box.left >= card.width + GAP + EDGE) return { top: clampY(box.top), left: box.left - card.width - GAP };
  return { top: clampY(vh), left: clampX(right - card.width - GAP) };
};

const Overlay = ({ steps, index, setIndex, onSkip, onFinish }) => {
  const step = steps[index];
  const last = index === steps.length - 1;
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const here = useRef("");
  here.current = pathname + search;
  const cardRef = useRef(null);
  const titleRef = useRef(null);
  const [box, setBox] = useState(null);
  const [ready, setReady] = useState(false);
  const [position, setPosition] = useState(null);

  // Open the step's page, then follow its target as the page loads, scrolls or resizes.
  useEffect(() => {
    if (here.current !== step.to) navigate(step.to);
    setReady(false);
    const startedAt = Date.now();
    let scrolled = false;
    let frame;

    const follow = () => {
      const el = step.target && here.current === step.to ? findTarget(step.target) : null;
      if (el && !scrolled) {
        scrolled = true;
        if (isHidden(el)) {
          const tall = el.getBoundingClientRect().height > window.innerHeight * 0.4;
          el.scrollIntoView({ block: tall ? "start" : "center", behavior: "auto" });
        }
      }
      const next = el ? boxOf(el) : null;
      setBox((b) => (sameBox(b, next) ? b : next));
      if (el || !step.target || Date.now() - startedAt > FIND_TIMEOUT) setReady(true);
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [step, navigate]);

  useLayoutEffect(() => {
    const place = () => {
      const card = cardRef.current;
      if (!card) return;
      const next = placeCard(box, { width: card.offsetWidth, height: card.offsetHeight });
      setPosition((p) => (p && p.top === next.top && p.left === next.left ? p : next));
    };
    place();
    window.addEventListener("resize", place);
    // The welcome drawing and late fonts change the card's height after the first layout.
    const observer = window.ResizeObserver && new ResizeObserver(place);
    if (observer && cardRef.current) observer.observe(cardRef.current);
    return () => {
      window.removeEventListener("resize", place);
      observer?.disconnect();
    };
  }, [box, index]);

  // Moving focus to the new title makes screen readers announce each step.
  useEffect(() => {
    if (ready) titleRef.current?.focus({ preventScroll: true });
  }, [index, ready]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onSkip();
      else if (e.key === "ArrowRight" && !last) setIndex(index + 1);
      else if (e.key === "ArrowLeft" && index > 0) setIndex(index - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, last, onSkip, setIndex]);

  return createPortal(
    <div className="tour">
      {box && ready ? <div className="tour__spot" style={box} /> : <div className="tour__shade" />}
      <div
        ref={cardRef}
        className={`tour__card ${ready && position ? "is-ready" : ""}`}
        style={position || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-text"
      >
        <button type="button" className="icon-btn tour__close" onClick={onSkip} aria-label="Close the tutorial">
          <X size={18} />
        </button>
        {step.welcome ? (
          <HeroScene className="tour__art" />
        ) : (
          <p className="tour__count">
            Step {index} of {steps.length - 1}
          </p>
        )}
        <h2 id="tour-title" ref={titleRef} tabIndex={-1}>
          {step.title}
        </h2>
        <p id="tour-text">{step.text}</p>
        {!step.welcome && (
          <div className="tour__progress" aria-hidden="true">
            {steps.slice(1).map((s, i) => (
              <span key={s.title} className={i < index ? "is-on" : ""} />
            ))}
          </div>
        )}
        <div className="tour__actions">
          {step.welcome ? (
            <button type="button" className="btn btn--ghost btn--sm" onClick={onSkip}>
              Skip for now
            </button>
          ) : (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setIndex(index - 1)}>
              <ArrowLeft size={15} /> Back
            </button>
          )}
          <button type="button" className="btn btn--primary btn--sm" onClick={() => (last ? onFinish() : setIndex(index + 1))}>
            {step.welcome ? "Show me around" : last ? "Finish" : "Next"} {!last && <ArrowRight size={15} />}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

/** Must sit inside the router: the tutorial moves between pages. */
export const TutorialProvider = ({ children }) => {
  const session = useSession();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const userId = session?.userId;
  const role = session?.role;
  const firstName = session?.firstName;

  const start = useCallback(() => {
    setIndex(0);
    setOpen(true);
  }, []);

  // New members see it once; signing out (or an expired session) puts it away.
  useEffect(() => {
    setOpen(false);
    if (userId && getTutorialStatus(userId) === TUTORIAL.PENDING) start();
  }, [userId, start]);

  const close = useCallback(
    (status) => {
      setTutorialStatus(userId, status);
      setOpen(false);
      setTimeout(() => document.getElementById("main")?.focus({ preventScroll: true }), 0);
    },
    [userId]
  );

  const onSkip = useCallback(() => {
    close(TUTORIAL.SKIPPED);
    toast("No problem. The tutorial is in Settings whenever you need it.");
  }, [close, toast]);

  const onFinish = useCallback(() => {
    close(TUTORIAL.DONE);
    navigate(homePathFor(role));
    toast("You're all set. Welcome to the neighborhood!");
  }, [close, navigate, role, toast]);

  const active = open && !!userId;
  const steps = useMemo(() => tutorialSteps({ role, firstName }), [role, firstName]);
  const value = useMemo(() => ({ active, start }), [active, start]);

  return (
    <TutorialContext.Provider value={value}>
      {children}
      {active && <Overlay steps={steps} index={index} setIndex={setIndex} onSkip={onSkip} onFinish={onFinish} />}
    </TutorialContext.Provider>
  );
};
