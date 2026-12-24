import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ChevronDown, Headphones, Heart, Menu, Microscope, Sparkles, Users, X } from "lucide-react";
import { Link, useLocation } from "wouter";
import canaryLogo from "@assets/Canary Foundation Logo_1752513431783.webp";
import { programs } from "@/components/program-directory";
import { trackClick } from "@/lib/analytics";

interface NavItem {
  name: string;
  path?: string | null;
  subItems?: NavItem[];
}

interface NavSection {
  items: NavItem[];
}

const navigationStructure: Record<string, NavSection> = {
  "About Canary": {
    items: [
      { name: "Our Mission", path: "/about/overview" },
      { name: "Founder & Oral History", path: "/oral-history" },
      { name: "Staff", path: "/about/staff" },
      { name: "Board of Directors", path: "/about/board-directors" },
      { name: "Leadership Council", path: "/about/leadership-council" },
      { name: "Scientific Leadership", path: "/about/scientific-leadership" },
      {
        name: "Awards",
        path: "/about/awards",
        subItems: [
          { name: "Don Listwin Award", path: "/about/awards/listwin" },
          {
            name: "Sanjiv “Sam” Gambhir Memorial Award",
            path: "/about/awards/gambhir",
          },
        ],
      },
      { name: "Financials", path: "/about/financials" },
    ],
  },
  "Canary Approach": {
    items: [
      { name: "Overview", path: "/approach/overview" },
    ],
  },
  "Canary Science": {
    items: [
      { name: "Overview", path: "/science/overview" },
      { name: "Funding by Invitation", path: "/science/funding-by-invitation" },
      {
        name: "Programs",
        path: "/science/programs",
        subItems: [
          {
            name: "Tumors",
            path: "/science/programs/tumors",
            subItems: programs.map(({ name, slug }) => ({
              name,
              path: `/science/programs/tumors/${slug}`,
            })),
          },
          {
            name: "Clinical Progress",
            path: "/science/programs/clinical-progress",
            subItems: [
              { name: "Clinical Studies", path: "/science/programs/clinical-studies" },
            ],
          },
          { name: "Team Updates", path: "/science/programs/team-updates" },
        ],
      },
      {
        name: "Centers",
        path: "/science/centers",
        subItems: [
          {
            name: "Canary Center at Stanford",
            path: "/science/centers/stanford",
            subItems: [
              { name: "For Scientists", path: "/science/centers/stanford/for-scientists" },
              { name: "Biomarkers", path: "/science/centers/stanford/biomarkers" },
              { name: "Imaging", path: "/science/centers/stanford/imaging" },
            ],
          },
          { name: "FHCC", path: "/science/centers/fhcc" },
        ],
      },
    ],
  },
};

function pathIsActive(location: string, path?: string | null) {
  if (!path) return false;
  return path === "/" ? location === path : location === path || location.startsWith(`${path}/`);
}

const focusStyle = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b38600] focus-visible:ring-offset-2";

function NavItems({ items, location, onNavigate, mobile = false, depth = 0 }: {
  items: NavItem[];
  location: string;
  onNavigate: () => void;
  mobile?: boolean;
  depth?: number;
}) {
  return (
    <ul className={depth === 0 ? "space-y-1" : "ml-3 space-y-1 border-l border-black/10 pl-2"}>
      {items.map((item) => (
        <li key={item.path ?? item.name}>
          {item.path && (
            <Link href={item.path} onClick={onNavigate}
              aria-current={location === item.path ? "page" : undefined}
              className={`flex min-h-11 items-center rounded-lg px-3 py-2 text-sm leading-snug transition-colors motion-reduce:transition-none ${focusStyle} ${location === item.path ? "bg-[#ffc400]/20 font-semibold text-[#242722]" : "text-[#324e59] hover:bg-black/[0.04] hover:text-[#242722]"}`}>
              {item.name}
              {location === item.path && <span aria-hidden="true" className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a6800]" />}
            </Link>
          )}
          {item.subItems && !(mobile && item.path === "/science/programs/tumors") && <NavItems mobile={mobile} items={item.subItems} location={location} onNavigate={onNavigate} depth={depth + 1} />}
        </li>
      ))}
    </ul>
  );
}

const sectionDetails = {
  "About Canary": { icon: Users, text: "The people and purpose behind the science.", href: "/about/overview" },
  "Canary Approach": { icon: Sparkles, text: "Collaboration with a shared purpose: earlier detection.", href: "/approach/overview" },
  "Canary Science": { icon: Microscope, text: "Explore the programs, people, and places advancing early detection.", href: "/science/overview" },
};

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [location] = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const desktopButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) {
        setOpenDropdown(null);
        setIsMenuOpen(false);
      }
    };
    const closeHiddenMenu = () => {
      if (mobileToggleRef.current?.offsetWidth) setOpenDropdown(null);
      else setIsMenuOpen(false);
    };
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(closeHiddenMenu) : null;
    if (mobileToggleRef.current) observer?.observe(mobileToggleRef.current);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => { setIsMenuOpen(false); setOpenDropdown(null); }, [location]);
  useEffect(() => {
    if (isMenuOpen) {
      mobileMenuRef.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    } else {
      setMobileSection(null);
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const menu = mobileMenuRef.current;
    const expanded = menu?.querySelector<HTMLElement>('button[aria-expanded="true"]');
    if (menu && expanded) {
      // Keep the active section and its first links visible in landscape.
      const top = expanded.getBoundingClientRect().top - menu.getBoundingClientRect().top;
      if (top < 0 || top + 240 > menu.clientHeight) menu.scrollTop += top - 8;
    }
  }, [mobileSection]);

  const closeMenus = () => { setOpenDropdown(null); setIsMenuOpen(false); };
  // Safari can leave focus on the document after tapping a disclosure.
  useEffect(() => {
    if (!isMenuOpen && !openDropdown) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      if (isMenuOpen) mobileToggleRef.current?.focus();
      if (openDropdown) desktopButtonRefs.current[openDropdown]?.focus();
      setOpenDropdown(null);
      setIsMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isMenuOpen, openDropdown]);

  const topLink = `inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-[#242722] transition-colors hover:bg-black/[0.04] motion-reduce:transition-none ${focusStyle}`;

  return (
    <>
      <a href="#main-content" className="skip-link fixed left-4 top-3 z-[100] rounded-lg bg-[#242722] px-4 py-3 font-semibold text-white shadow-lg"
        onClick={(event) => {
          const target = document.getElementById("main-content") ?? document.querySelector<HTMLElement>("main");
          if (!target) return;
          event.preventDefault();
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus(); target.scrollIntoView();
        }}>Skip to main content</a>
      <header className="site-header sticky top-0 z-50 border-b border-black/[0.08] bg-[#fffdf7]/95 backdrop-blur-lg">
        <nav ref={navRef} aria-label="Main navigation" className="page-width relative py-3"
          onBlur={(event) => {
            if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget as Node)) closeMenus();
          }}>
          <div className="flex items-center justify-between gap-2">
            <Link href="/" onClick={closeMenus} className={`brand-link flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg sm:gap-3 ${focusStyle}`} aria-label="Canary Foundation home">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center">
                <img src={canaryLogo} alt="" width={36} height={36} className="h-11 w-11 object-contain" />
              </span>
              <span className="brand-name">Canary <span>Foundation</span></span>
            </Link>
            <div className="hidden items-center gap-1 xl:flex desktop-nav">
              <Link href="/" className={`${topLink} ${location === "/" ? "bg-black/[0.04]" : ""}`} aria-current={location === "/" ? "page" : undefined}>Home</Link>
              <Link href="/blog" className={`${topLink} ${pathIsActive(location, "/blog") ? "bg-[#eef4f4] text-[#07576a]" : ""}`} aria-current={location === "/blog" ? "page" : undefined}>News</Link>
              {Object.entries(navigationStructure).map(([name, section]) => {
                const id = `desktop-${name.toLowerCase().replace(/\s+/g, "-")}`;
                if (name === "Canary Approach") {
                  return <Link key={name} href="/approach/overview" onClick={closeMenus} className={topLink} aria-current={location === "/approach/overview" ? "page" : undefined}>Approach</Link>;
                }
                const isOpen = openDropdown === name;
                const details = sectionDetails[name as keyof typeof sectionDetails];
                const Icon = details.icon;
                // Oral History has its own top-level link, so only that one is marked.
                const active = location !== "/oral-history" && section.items.some((item) => pathIsActive(location, item.path));
                return (
                  <div key={name}>
                    <button ref={(element) => { desktopButtonRefs.current[name] = element; }} type="button"
                      className={`${topLink} gap-1.5 ${active || isOpen ? "bg-[#eef4f4] text-[#07576a]" : ""}`}
                      aria-expanded={isOpen} aria-controls={id}
                      onClick={() => setOpenDropdown(isOpen ? null : name)}
                      onKeyDown={(event) => {
                        if (event.key !== "ArrowDown") return;
                        event.preventDefault(); setOpenDropdown(name);
                        requestAnimationFrame(() => document.getElementById(id)?.querySelector<HTMLElement>("a")?.focus());
                      }}>
                      {name === "Canary Science" ? "Research" : "About"}<ChevronDown aria-hidden="true" className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div id={id} className="absolute left-6 right-6 top-full mt-2 max-h-[min(75vh,calc(100vh-6rem))] overflow-y-auto rounded-2xl border border-black/10 bg-white p-5 shadow-[0_20px_60px_-20px_rgba(30,35,25,0.25)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-150">
                        <div className="grid grid-cols-[220px_1fr] gap-6">
                          <div className="rounded-xl bg-[#edf5f4] p-5">
                            <Icon aria-hidden="true" className="mb-5 h-7 w-7 text-[#07576a]" strokeWidth={1.5} />
                            <p className="mb-2 text-lg font-semibold text-[#242722]">{name}</p>
                            <p className="mb-5 text-sm leading-relaxed text-[#626659]">{details.text}</p>
                            <Link href={details.href} onClick={closeMenus} className={`inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-[#242722] ${focusStyle}`}>Explore overview <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></Link>
                          </div>
                          <div className={name === "Canary Science" ? "grid grid-cols-[0.7fr_1.2fr_1.1fr] gap-4" : name === "About Canary" ? "grid grid-cols-2 gap-4" : "max-w-sm"}>
                            {name === "Canary Science" ? <>
                              <NavItems items={section.items.filter((item) => !item.subItems)} location={location} onNavigate={closeMenus} />
                              {section.items.filter((item) => item.subItems).map((item) => <NavItems key={item.path} items={[item]} location={location} onNavigate={closeMenus} />)}
                            </> : name === "About Canary" ? <>
                              <NavItems items={section.items.slice(0, 4)} location={location} onNavigate={closeMenus} />
                              <NavItems items={section.items.slice(4)} location={location} onNavigate={closeMenus} />
                            </> : <NavItems items={section.items} location={location} onNavigate={closeMenus} />}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              <Link href="/oral-history" className={topLink} aria-current={location === "/oral-history" ? "page" : undefined}>Oral History</Link>
              <Link href="/contact" className={topLink} aria-current={location === "/contact" ? "page" : undefined}>Contact</Link>
              <Button asChild className="ml-3 min-h-11 rounded-full bg-[#ffc400] px-5 font-semibold text-[#242722] shadow-none hover:bg-[#efd000]">
                <Link href="/donate" onClick={() => trackClick("take_action_header", "cta")}><Heart aria-hidden="true" className="h-4 w-4" strokeWidth={1.7} />Donate</Link>
              </Button>
            </div>
            <Link href="/donate" className="mobile-gift sun-button ml-auto" onClick={() => { trackClick("take_action_mobile", "cta"); closeMenus(); }}>
              <Heart aria-hidden="true" size={16} /> Donate
            </Link>
            <button ref={mobileToggleRef} type="button" className={`menu-toggle flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-black/10 text-[#242722] hover:bg-black/[0.04] ${focusStyle}`}
              aria-label={isMenuOpen ? "Close main menu" : "Open main menu"} aria-expanded={isMenuOpen} aria-controls="mobile-main-menu"
              onClick={() => setIsMenuOpen((open) => !open)}>
              {isMenuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
            </button>
          </div>
          {isMenuOpen && (
            <div className="menu-backdrop" aria-hidden="true" onClick={() => {
              closeMenus();
              mobileToggleRef.current?.focus({ preventScroll: true });
            }} />
          )}
          {isMenuOpen && (
            <div ref={mobileMenuRef} id="mobile-main-menu">
              <div className="menu-shortcuts">
                <Link href="/" onClick={closeMenus} className={topLink} aria-current={location === "/" ? "page" : undefined}>Home</Link>
                <Link href="/blog" onClick={closeMenus} className={topLink} aria-current={location === "/blog" ? "page" : undefined}>News</Link>
                <Link href="/contact" onClick={closeMenus} className={topLink} aria-current={location === "/contact" ? "page" : undefined}>Contact</Link>
              </div>
              {["Canary Science", "About Canary"].map(name => {
                const id = `mobile-${name.toLowerCase().replace(/\s+/g, "-")}`;
                const science = name === "Canary Science";
                const isOpen = mobileSection === name;
                const Icon = science ? Microscope : Users;
                const items = navigationStructure[name].items;
                return (
                  <div key={name} className="menu-section">
                    <button type="button" className={`menu-row ${focusStyle}`} aria-expanded={isOpen} aria-controls={id}
                      onClick={() => setMobileSection(isOpen ? null : name)}>
                      <Icon aria-hidden="true" size={19} />{science ? "Research" : "About"}
                      <ChevronDown aria-hidden="true" size={17} className={`ml-auto ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                    {isOpen && (
                      <div id={id} className="mb-2 rounded-xl bg-[#edf5f4] p-2">
                        {science && (
                          <div className="menu-programs">
                            {programs.map(({ slug, name, icon: ProgramIcon }) => {
                              const href = `/science/programs/tumors/${slug}`;
                              return (
                                <Link key={slug} href={href} onClick={closeMenus} className={focusStyle}
                                  aria-current={location === href ? "page" : undefined}>
                                  <ProgramIcon size={17} aria-hidden="true" />{name}
                                </Link>
                              );
                            })}
                          </div>
                        )}
                        <NavItems items={items} location={location} onNavigate={closeMenus} mobile />
                      </div>
                    )}
                  </div>
                );
              })}
              <Link href="/approach/overview" className={`menu-row ${focusStyle}`} onClick={closeMenus}
                aria-current={location === "/approach/overview" ? "page" : undefined}>
                <Sparkles aria-hidden="true" size={19} />Approach<ArrowUpRight aria-hidden="true" size={17} className="ml-auto" />
              </Link>
              <Link href="/oral-history" onClick={closeMenus} className={`menu-row ${focusStyle}`} aria-current={location === "/oral-history" ? "page" : undefined}>
                <Headphones aria-hidden="true" size={19} />Oral History<ArrowUpRight aria-hidden="true" size={17} className="ml-auto" />
              </Link>
            </div>
          )}
        </nav>
      </header>
    </>
  );
}
