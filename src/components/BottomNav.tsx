"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import { tabs } from "@/lib/copy";

const icons: Record<string, React.ReactNode> = {
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  model: <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5" />,
  units: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  residency: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4" />,
  chat: <path d="M4 5h16v11H8l-4 4z" />,
};

/** App-style tab bar on phones and tablets, in the thumb zone, like a native app. */
export function BottomNav({ lang }: { lang: Locale }) {
  const path = usePathname();
  const l = tabs[lang];
  const home = `/${lang}`;
  const [section, setSection] = useState("home");

  // Highlight the tab of the section in view while scrolling the home page.
  useEffect(() => {
    if (path !== home) return;
    // "projeto" is watched only to switch the highlight off once the 3D model scrolls away,
    // so the Maquete tab never stays lit over the project photos below it.
    const ids = ["residencias", "maquete", "projeto"];
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (vis) setSection(vis.target.id === "maquete" ? "model" : vis.target.id === "residencias" ? "units" : "");
        else if (window.scrollY < 300) setSection("home");
      },
      { threshold: [0.25, 0.5] },
    );
    els.forEach((e) => io.observe(e));
    const onTop = () => window.scrollY < 300 && setSection("home");
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [path, home]);

  const active = path.startsWith(`${home}/residencia`) ? "residency" : path.startsWith(`${home}/unidades`) ? "units" : section;
  const items: [string, string, string][] = [
    ["home", home, l.home],
    ["model", `${home}#maquete`, l.model],
    ["units", `${home}#residencias`, l.units],
    ["residency", `${home}/residencia`, l.residency],
  ];
  const cls = (k: string) =>
    `flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium ${active === k ? "text-ink" : "text-ink/55"}`;
  const icon = (k: string) => (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={active === k ? 2 : 1.6} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {icons[k]}
    </svg>
  );

  return (
    <nav
      aria-label="Menu"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
    >
      <div className="flex h-16">
        {items.map(([k, href, label]) => (
          <Link key={k} href={href} className={cls(k)} aria-current={active === k ? "page" : undefined} onClick={() => setSection(k)}>
            {icon(k)}
            {label}
          </Link>
        ))}
        <button className={cls("chat")} onClick={() => window.dispatchEvent(new Event("vm-chat-open"))}>
          {icon("chat")}
          {l.chat}
        </button>
      </div>
    </nav>
  );
}
