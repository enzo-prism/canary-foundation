import { useCallback, useEffect, useRef, useState } from "react";
import splashPhoto from "@assets/canary-long-beach-april-2005.jpg";
import thumbnail from "@assets/canary-intro-thumb.webp";
import { Play, SkipForward } from "lucide-react";

export const HOME_OPENING_SPLASH_STORAGE_KEY = "canary.homeOpeningSplash.shown";
export const HOME_OPENING_SPLASH_HOLD_MS = 11000;
export const HOME_OPENING_SPLASH_FADE_MS = 500;
export const HOME_OPENING_SPLASH_PHOTO_MS = 5000;
export const HOME_OPENING_SPLASH_TITLE_MS = 3000;
export const HOME_OPENING_SPLASH_CAPTION = "Canary Ovarian Cancer Team 2004";
export const HOME_OPENING_SPLASH_TITLE = "THE BEGINNING.";

// Survives wouter remounts on `/`, resets on a full document load.
let playedDuringThisDocument = false;

export function shouldPlayHomeOpeningSplash(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (playedDuringThisDocument) {
    return false;
  }

  try {
    const alreadyShownThisSession =
      sessionStorage.getItem(HOME_OPENING_SPLASH_STORAGE_KEY) === "1";

    // Reloads and in-app navigation must not replay the intro this session.
    if (alreadyShownThisSession) {
      return false;
    }

    playedDuringThisDocument = true;
    return true;
  } catch {
    playedDuringThisDocument = true;
    return true;
  }
}

function markHomeOpeningSplashShown(): void {
  try {
    sessionStorage.setItem(HOME_OPENING_SPLASH_STORAGE_KEY, "1");
  } catch {
    // Private mode / blocked storage: still play for this visit.
  }
}

// Keep the first-visit sequence inline. Only an explicit replay opens a modal.
export default function HomeOpeningSplash() {
  const [mode, setMode] = useState<"idle" | "preview" | "replay">("idle");
  const [scene, setScene] = useState<"photo" | "title" | "caption">("photo");
  const dialog = useRef<HTMLDialogElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback(() => {
    if (skip.current === document.activeElement) play.current?.focus({ preventScroll: true });
    dialog.current?.close();
    setMode("idle");
    setScene("photo");
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!preference.matches && !window.location.hash && shouldPlayHomeOpeningSplash()) {
      markHomeOpeningSplashShown();
      setMode("preview");
    }
    const stop = () => { if (preference.matches) dismiss(); };
    preference.addEventListener("change", stop);
    return () => preference.removeEventListener("change", stop);
  }, [dismiss]);

  useEffect(() => {
    if (mode === "idle") return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) dismiss();
    };
    const title = window.setTimeout(() => setScene("title"), HOME_OPENING_SPLASH_PHOTO_MS);
    const caption = window.setTimeout(() => setScene("caption"), HOME_OPENING_SPLASH_PHOTO_MS + HOME_OPENING_SPLASH_TITLE_MS);
    const end = window.setTimeout(dismiss, HOME_OPENING_SPLASH_HOLD_MS);
    window.addEventListener("keydown", escape);
    return () => {
      [title, caption, end].forEach(timer => window.clearTimeout(timer));
      window.removeEventListener("keydown", escape);
    };
  }, [mode, dismiss]);

  const caption = scene === "caption" ? HOME_OPENING_SPLASH_CAPTION : HOME_OPENING_SPLASH_TITLE;
  return (
    <div className="intro">
      <button ref={play} className="play-story" aria-label="Play The Beginning, 11 seconds" type="button"
        onClick={() => {
          setScene("photo");
          setMode("replay");
          dialog.current?.showModal();
          requestAnimationFrame(() => dialog.current?.querySelector("button")?.focus());
        }}>
        <span className="intro-photo">
          <img src={thumbnail} alt="" width="90" height="54" />
          {mode === "preview" && <span className="intro-progress" style={{ animationDuration: HOME_OPENING_SPLASH_HOLD_MS + "ms" }} />}
          <Play size={16} fill="currentColor" aria-hidden="true" />
        </span>
        <span>{mode === "preview" && scene !== "photo" ? caption : "The beginning"}
          <small>{mode === "preview" ? "Play full screen" : "Watch intro · 0:11"}</small>
        </span>
      </button>
      {mode === "preview" && (
        <button ref={skip} aria-label="Skip intro" type="button" onClick={dismiss}><SkipForward size={16} aria-hidden="true" /></button>
      )}
      <dialog ref={dialog} aria-label="The beginning" onCancel={dismiss} onClick={dismiss}>
        {mode === "replay" && (
          <>
            <img src={splashPhoto} alt="Canary Foundation gathering in Long Beach, April 2005" onError={dismiss} />
            {scene !== "photo" && <p key={scene} style={{ animationDuration: HOME_OPENING_SPLASH_FADE_MS + "ms" }}>{caption}</p>}
            <button type="button">Skip intro</button>
          </>
        )}
      </dialog>
    </div>
  );
}
