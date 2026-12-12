import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Shield, HandHeart, GraduationCap, Users2, MapPin, Stethoscope } from "lucide-react";
import { Link } from "wouter";
import { trackClick } from "@/lib/analytics";
import { FinancialDocumentSlots } from "@/components/financial-document-slots";
const highlights = [
  { date: "RESEARCH • OCTOBER 2026", title: "Catching Ovarian Cancer Before It Starts", summary: "A proposed imaging pilot would test advanced ultrasound and MRI to detect the tiny fallopian tube lesions that precede the deadliest ovarian cancer.", href: "/blog/catching-ovarian-cancer-before-it-starts" },
  { date: "NEWS • 2026", title: "Don Listwin Joins Moffitt’s Melanoma and Skin Cancer Advisory Board", href: "/blog/don-listwin-moffitt-melanoma-skin-cancer-advisory-board" },
  { date: "PRESS RELEASE • 2026", title: "Canary and Cinelli Family Foundations Expand Pancreatic Cancer Early Detection Efforts", href: "/blog/cinelli-family-foundation-canary-foundation-expand-pancreatic-cancer-early-detection" },
  { date: "RESEARCH • 2026", title: "April Science Meetings", href: "/blog/april-2026-science-meetings-stanford-ucsd" },
];

export function LatestNews() {
  return (
    <section id="news" className="page-width news-band">
      <div className="section-row">
        <h2>Latest news</h2>
        <Link href="/blog" className="more-link">All news <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="news-grid">
        {highlights.map(({ href, date, title, summary }) => (
          <Link key={href} href={href}>
            <span>{date}</span>
            <h3>{title}</h3>
            {summary && <p>{summary}</p>}
            <ArrowRight size={21} aria-hidden="true" />
          </Link>
        ))}
      </div>
      <Link href="/blog/canary-foundation-program-report-2025" className="more-link mt-6" onClick={() => trackClick("hero_report_callout", "home_hero")}>
        2025 program highlights <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </section>
  );
}

export function HomeLower() {
  return (
    <>
      <div className="page-width">
        <details className="deep-dive">
          <summary>Community outreach and partnerships</summary>
      {/* Community Outreach Section */}
      <section id="outreach" className="border-t border-stone-200/70 bg-[#f8f7f2] py-20 md:py-28">
        <div className="container mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="mx-auto max-w-3xl text-center mb-12 md:mb-16">
              <h2 className="text-3xl font-semibold tracking-tight text-dark mb-5 md:text-5xl">Community Outreach</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                We are committed to addressing health disparities and expanding access to early cancer detection in underserved communities.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 mb-12">
              <Card className="rounded-2xl border-stone-200 bg-white shadow-none">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center mb-4">
                    <Users2 aria-hidden="true" strokeWidth={1.7} className="w-6 h-6 text-dark" />
                  </div>
                  <h3 className="text-xl font-semibold text-dark mb-3">Community Partnerships</h3>
                  <p className="text-gray-600 mb-4">
                    Collaborations with Stanford Cancer Institute's Office of Cancer Health Equity and community organizations like Baywell Health in Oakland, 
                    serving the Black community for 50 years with lung cancer screening programs.
                  </p>
                  <div className="text-stone-700 font-medium">Active Partnerships</div>
                </CardContent>
              </Card>
              
              <Card className="rounded-2xl border-stone-200 bg-white shadow-none">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center mb-4">
                    <MapPin aria-hidden="true" strokeWidth={1.7} className="w-6 h-6 text-dark" />
                  </div>
                  <h3 className="text-xl font-semibold text-dark mb-3">Federally Qualified Health Centers</h3>
                  <p className="text-gray-600 mb-4">
                    Expanding access through conversations with FQHCs to broaden screening criteria, including 20 years of smoking vs. 20 pack-years, 
                    and including never-smokers with family history, especially in Asian populations.
                  </p>
                  <div className="text-stone-700 font-medium">Expanding Access</div>
                </CardContent>
              </Card>
            </div>
            
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8">
              <h3 className="text-2xl font-semibold text-dark mb-6 text-center">Innovative Access Solutions</h3>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <Shield aria-hidden="true" strokeWidth={1.7} className="w-5 h-5 text-dark" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-dark mb-2">Teal Health Partnership</h4>
                      <p className="text-stone-600 text-sm leading-relaxed">
                        At-home self-collect cervical cancer screening with primary HPV testing, overcoming discomfort and access barriers. 
                        Founded by Avnesh Thakor, with Joseph M. DeSimone on Board of Directors.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <Stethoscope aria-hidden="true" strokeWidth={1.7} className="w-5 h-5 text-dark" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-dark mb-2">Point-of-Care Ultrasound</h4>
                      <p className="text-stone-600 text-sm leading-relaxed">
                        Developing low-cost, accessible POCUS tools for biomarker confirmation (CA-125 for ovarian, CA-19 for pancreatic cancers) 
                        to improve detection in resource-limited settings.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-start space-x-4 mb-6">
                    <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <GraduationCap aria-hidden="true" strokeWidth={1.7} className="w-5 h-5 text-dark" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-dark mb-2">Educational Barriers</h4>
                      <p className="text-stone-600 text-sm leading-relaxed">
                        Addressing administrative and regulatory hurdles to preventive surgeries, such as fallopian tube removal during 
                        non-gynecologic procedures to reduce ovarian cancer risk.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-5 sm:flex-row">
                    <div className="w-12 h-12 bg-yellow-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                      <HandHeart aria-hidden="true" strokeWidth={1.7} className="w-5 h-5 text-dark" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-dark mb-2">Compassionate Care</h4>
                      <p className="text-stone-600 text-sm leading-relaxed">
                        Grant projects supporting innovative, early-stage efforts in compassion, justice, and sustainability 
                        aligned with our cancer-focused mission.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

        </details>
      </div>
      <section id="financials" className="page-width giving-band">
        <div>
          <p className="eyebrow">Financial transparency</p>
          <h2>Support early detection</h2>
          <p>Canary Foundation is a 501(c)(3) nonprofit. Over $100M directly raised has led to over $1B in grant support.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6">
            <Link href="/donate" className="sun-button" onClick={() => trackClick("support_research_hero", "cta")}>Ways to give <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/about/financials" className="more-link">Financials <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <FinancialDocumentSlots />
      </section>
    </>
  );
}
