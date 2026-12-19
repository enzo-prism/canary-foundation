import { ArrowRight, Dna, ScanLine, Stethoscope, Waves } from "lucide-react";
import { Link } from "wouter";

export const programs = [
  { name: "Prostate", slug: "prostate", icon: Stethoscope, detail: "Surveillance and inherited risk" },
  { name: "Ovarian", slug: "ovarian", icon: Dna, detail: "Biomarkers and prevention" },
  { name: "Pancreatic", slug: "pancreatic", icon: Waves, detail: "Imaging and early detection" },
  { name: "Lung", slug: "lung", icon: ScanLine, detail: "Biomarkers and screening" },
];

export function ProgramDirectory() {
  return (
    <nav aria-label="Choose a cancer research program" className="program-directory">
      {programs.map(({ name, slug, icon: Icon, detail }) => (
        <Link key={slug} href={`/science/programs/tumors/${slug}`}>
          <Icon aria-hidden="true" strokeWidth={1.55} size={28} />
          <span><strong>{name} cancer</strong><small>{detail}</small></span>
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      ))}
    </nav>
  );
}

export function ProgramSwitcher({ current }: { current: string }) {
  return (
    <nav aria-label="Cancer research programs" className="program-switcher">
      {programs.map(({ name, slug, icon: Icon }) => (
        <Link key={slug} href={`/science/programs/tumors/${slug}`}
          aria-current={current === slug ? "page" : undefined}>
          <Icon size={18} aria-hidden="true" strokeWidth={1.6} />{name}
        </Link>
      ))}
    </nav>
  );
}
