"use client";

import { useEffect, useRef, useState } from "react";

const key = "portfolio-measurement";
const tagId = "AW-18384357914";
const destination = "AW-18384357914/Zq12COmItdIdEJqUrL5E";
type Choice = "allow" | "decline";
type TaggedWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

export default function EmailClickTracking() {
  const [ready, setReady] = useState(false);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);
  const tagStarted = useRef(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = window.localStorage.getItem(key); } catch { /* choice stays in memory */ }
    if (saved === "allow" || saved === "decline") setChoice(saved);
    else setOpen(true);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const w = window as TaggedWindow;
    const consent = {
      ad_storage: choice === "allow" ? "granted" : "denied",
      ad_user_data: choice === "allow" ? "granted" : "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    };
    if (choice !== "allow") {
      if (tagStarted.current) w.gtag?.("consent", "update", consent);
      return;
    }

    if (!tagStarted.current) {
      w.dataLayer ??= [];
      w.gtag ??= function () { w.dataLayer!.push(arguments); };
      w.gtag("consent", "default", consent);
      w.gtag("js", new Date());
      w.gtag("config", tagId, { send_page_view: false, allow_ad_personalization_signals: false });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${tagId}`;
      document.head.appendChild(script);
      tagStarted.current = true;
    } else {
      w.gtag?.("consent", "update", consent);
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      if (!event.target.closest('a[href^="mailto:"]')) return;
      // Do not send the email address or interfere with the mail app opening.
      w.gtag?.("event", "conversion", { send_to: destination });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [choice, ready]);

  function save(next: Choice) {
    try { window.localStorage.setItem(key, next); } catch { /* choice stays in memory */ }
    setChoice(next);
    setOpen(false);
  }

  if (!ready) return null;
  return (
    <div className="fixed bottom-3 right-3 z-50 max-w-[calc(100vw-1.5rem)]">
      {open ? (
        <section aria-label="Privacy choices" className="w-80 max-w-full rounded-lg border border-gray-300 bg-white p-4 text-sm text-gray-900 shadow">
          <p>Allow Google Ads to measure clicks on portfolio email links? The links work either way.</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className="rounded border border-gray-500 px-3 py-2" onClick={() => save("decline")}>Decline</button>
            <button type="button" className="rounded border border-gray-500 px-3 py-2" onClick={() => save("allow")}>Allow measurement</button>
          </div>
        </section>
      ) : (
        <button type="button" className="rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900" onClick={() => setOpen(true)}>Privacy choices</button>
      )}
    </div>
  );
}
