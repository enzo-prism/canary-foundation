import { ArrowRight, Microscope, Users, Shield, Target, Lightbulb, GraduationCap, Share2, Handshake, Stethoscope, Play, Pause } from "lucide-react";
import { ProgramDirectory } from "@/components/program-directory";
import HomeOpeningSplash from "@/components/home-opening-splash";
import cell from "@assets/canary-cell-1536.webp";
import smallCell from "@assets/canary-cell-768.webp";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { trackClick, trackVideo } from "@/lib/analytics";
import canaryAnimatedVideo from "@assets/canary foundation animated video_1753284730466.mp4";
import type { HomeInteractiveProps } from "./home-types";


export function HomeUpper() {
  return (
    <>
      <section id="home" className="canary-hero">
        <div className="hero-field" aria-hidden="true">
          <img alt="" src={cell} srcSet={smallCell + " 768w, " + cell + " 1536w"}
            sizes="(max-width: 659px) 94vw, (min-width: 1700px) 1100px, 66vw" width="1536" height="1024" />
        </div>
        <div className="page-width">
          <div className="hero-copy">
            <p className="eyebrow">Early detection since 2004</p>
            <h1>Finding cancer <em>earlier.</em></h1>
            <p className="hero-deck">
              Canary Foundation funds research into biomarkers and imaging technologies to help scientists detect cancer at its earliest stages.
            </p>
            <div className="hero-actions">
              <Link href="/science/programs" className="sun-button" onClick={() => trackClick("explore_programs_hero", "cta")}>
                Explore our research <ArrowRight size={19} aria-hidden="true" />
              </Link>
              <HomeOpeningSplash />
            </div>
          </div>
        </div>
      </section>
      <section id="programs" className="program-band">
        <div className="page-width">
          <div className="section-row">
            <h2>Research programs</h2>
            <Link href="/science/programs/team-updates" className="more-link" aria-label="Team reports"><span><span className="report-prefix">Team </span>reports</span> <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <ProgramDirectory />
        </div>
      </section>
    </>
  );
}

export function FoundationArchive({
  timelineEvents, selectedTimelineItem, setSelectedTimelineItem, videoRef, isVideoPlaying,
  setIsVideoPlaying, programCards,
}: HomeInteractiveProps) {
  const event = timelineEvents[selectedTimelineItem];
  return (
    <>
      <section id="timeline" className="story-band">
        <div className="page-width story-grid">
          <div>
            <p className="eyebrow">Our history</p>
            <h2>How Canary began</h2>
            <p>Don Listwin founded Canary Foundation in 2004 after losing his mother, Grace, to ovarian cancer.</p>
            <Link href="/oral-history" className="more-link">Listen to Don’s story <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className="milestones">
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="milestone">Choose a milestone</label>
              <select id="milestone" value={selectedTimelineItem} onChange={(e) => setSelectedTimelineItem(Number(e.target.value))}>
                {timelineEvents.map((entry, i) => <option key={i} value={i}>{entry.year} · {entry.title}</option>)}
              </select>
              {[-1, 1].map(step => (
                <button key={step} type="button" disabled={!timelineEvents[selectedTimelineItem + step]}
                  aria-label={step === 1 ? "Next milestone" : "Previous milestone"}
                  onClick={() => setSelectedTimelineItem(selectedTimelineItem + step)}>
                  <ArrowRight size={19} aria-hidden="true" className={step === 1 ? "" : "rotate-180"} />
                </button>
              ))}
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div key={selectedTimelineItem} className="milestone-copy">
                <span>{event.year}</span>
                <h3>{event.title}</h3>
                <p>{event.description}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="page-width">
        <details className="deep-dive" onToggle={e => { if (!e.currentTarget.open) setIsVideoPlaying(false); }}>
          <summary>Research methods and the Canary Center</summary>
      {/* Programs Section */}
      <section id="research-methods" className="py-16 md:py-20 bg-light">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-6">Research Programs</h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              Our comprehensive research programs target the most challenging cancers through innovative detection methods and precision medicine approaches.
            </p>

            {/* Learn More About Programs */}
            <div className="text-center">
              <Button asChild
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-dark font-semibold"
                ><Link href="/science/programs">
                  Explore All Programs
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link></Button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {programCards.map((program) => {
              const Icon = program.icon;
              return (
                <Card key={program.title} className="flex h-full flex-col bg-white">
                  <div className="flex items-center gap-4 px-6 pt-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary">
                      <Icon aria-hidden="true" strokeWidth={1.6} className="h-5 w-5 text-dark" />
                    </div>
                    <h3 className="text-lg font-semibold text-dark">{program.title}</h3>
                  </div>
                  <CardContent className="flex flex-1 flex-col p-6">
                    <p className="mb-4 flex-1 text-gray-600">{program.description}</p>
                    <Button asChild variant="ghost" size="sm" className="h-auto justify-start whitespace-normal p-0 text-left font-medium text-primary hover:bg-transparent hover:text-primary-dark">
                      <Link href={program.href}>
                        Explore {program.title} <ArrowRight aria-hidden="true" className="ml-1 h-3 w-3" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-16 md:py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-6">Our Mission</h2>
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              Canary is focused on the early detection of solid tumors, emphasizing minimally invasive diagnostic and imaging strategies to identify cancer at curable stages.
              Our expanded vision includes precision treatment, extending beyond cancer to neurology, cardiology, and autoimmune conditions.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              Our anchor institution is the Canary Center at Stanford University, with affiliate relationships around the world including Cambridge University and OHSU in Portland.
              We support two specialized teams comprised of disease-specific experts from North America: women's health focused on ovarian cancer early detection,
              and men's program focused on prostate cancer.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              Our commitment extends to developing low-cost, accessible tools and addressing health disparities in underserved communities through outreach and partnerships.
            </p>

            {/* Learn More About Mission */}
            <div className="text-center">
              <Button asChild
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary hover:text-dark font-semibold"
                ><Link href="/about/overview">
                  Learn More About Our Mission
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link></Button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mb-6">
                  <Stethoscope className="text-dark text-2xl" />
                </div>
                <h3 className="text-xl font-semibold text-dark mb-4">Early Detection Focus</h3>
                <p className="text-gray-600 mb-4">We develop breakthrough technologies and biomarkers for detecting cancer at its earliest, most treatable stages.</p>
                <Button asChild
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary-dark hover:bg-primary/10 font-medium p-0"
                  ><Link href="/science/overview">
                    Explore Early Detection Research <ArrowRight className="w-3 h-3 ml-1" />
                  </Link></Button>
              </CardContent>
            </Card>

            <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mb-6">
                  <Users className="text-dark text-2xl" />
                </div>
                <h3 className="text-xl font-semibold text-dark mb-4">Global Collaborations</h3>
                <p className="text-gray-600 mb-4">We foster partnerships with leading institutions worldwide to accelerate discoveries in cancer detection and treatment.</p>
                <Button asChild
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary-dark hover:bg-primary/10 font-medium p-0"
                  ><Link href="/approach/overview">
                    Explore Our Collaborative Approach <ArrowRight className="w-3 h-3 ml-1" />
                  </Link></Button>
              </CardContent>
            </Card>

            <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mb-6">
                  <Shield className="text-dark text-2xl" />
                </div>
                <h3 className="text-xl font-semibold text-dark mb-4">Advanced Imaging</h3>
                <p className="text-gray-600 mb-4">Supporting advanced imaging for two decades, including building a new cancer imaging center at UCSD focused on low-cost ultrasound.</p>
                <Button asChild
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:text-primary-dark hover:bg-primary/10 font-medium p-0"
                  ><Link href="/science/centers">
                    Explore Our Research Centers <ArrowRight className="w-3 h-3 ml-1" />
                  </Link></Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Canary Center at Stanford Section */}
      <section id="canary-center" className="py-16 md:py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-dark mb-6">Canary Center at Stanford</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                The Canary Center at Stanford is focused on the detection of cancer and other diseases at their earliest stages when treatment is most effective.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <h3 className="text-2xl font-semibold text-dark mb-6">Our Approach</h3>
                <p className="text-gray-600 mb-4">
                  Research to discover and implement minimally invasive diagnostic and imaging strategies is complemented by support for innovations in precision treatment.
                </p>
                <p className="text-gray-600 mb-4">
                  Faculty and Affiliates are engaged in a variety of research programs and collaborations throughout the Stanford campus and beyond, testing new categories of biomarkers such as exosomes and glycoproteins.
                </p>
                <p className="text-gray-600 mb-6">
                  The Center supports infrastructure for developing innovative therapies and applies mathematical models to predict patient outcomes.
                </p>

                {/* Learn More About Centers */}
                <Button asChild
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary hover:text-dark font-semibold"
                  ><Link href="/science/centers">
                    Learn About Our Centers
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link></Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                      <Microscope className="w-6 h-6 text-dark" />
                    </div>
                    <h4 className="font-semibold text-dark mb-2">Advanced Biomarkers</h4>
                    <p className="text-sm text-gray-600">Exosomes and glycoproteins research</p>
                  </CardContent>
                </Card>

                <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                      <Target className="w-6 h-6 text-dark" />
                    </div>
                    <h4 className="font-semibold text-dark mb-2">Precision Medicine</h4>
                    <p className="text-sm text-gray-600">Mathematical models for outcomes</p>
                  </CardContent>
                </Card>

                <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                      <Lightbulb className="w-6 h-6 text-dark" />
                    </div>
                    <h4 className="font-semibold text-dark mb-2">Imaging Innovation</h4>
                    <p className="text-sm text-gray-600">Advanced imaging agents</p>
                  </CardContent>
                </Card>

                <Card className="bg-light hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                      <GraduationCap className="w-6 h-6 text-dark" />
                    </div>
                    <h4 className="font-semibold text-dark mb-2">Education</h4>
                    <p className="text-sm text-gray-600">Next-generation scientists</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="bg-light rounded-lg p-8">
              <h3 className="text-2xl font-semibold text-dark mb-6 text-center">Global Collaboration</h3>
              <p className="text-gray-600 text-center mb-6">
                The Center collaborates with other Early Detection programs around the world, sharing samples, technologies, and healthcare expertise.
              </p>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                    <Share2 className="w-8 h-8 text-dark" />
                  </div>
                  <h4 className="font-semibold text-dark mb-2">Sample Sharing</h4>
                  <p className="text-sm text-gray-600">Collaborative research networks</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-dark" />
                  </div>
                  <h4 className="font-semibold text-dark mb-2">Internship Program</h4>
                  <p className="text-sm text-gray-600">Developing multidisciplinary scientists</p>
                </div>

                <div className="text-center">
                  <div className="w-16 h-16 bg-[#fff3c4] rounded-2xl border border-[#f0d887] flex items-center justify-center mx-auto mb-4">
                    <Handshake className="w-8 h-8 text-dark" />
                  </div>
                  <h4 className="font-semibold text-dark mb-2">Annual Conference</h4>
                  <p className="text-sm text-gray-600 mb-3">Early Detection of Cancer meeting</p>
                  <Button asChild
                      variant="ghost"
                      size="sm"
                      className="text-primary hover:text-primary-dark hover:bg-primary/10 font-medium p-0 text-xs"
                    ><Link href="/blog/edx25-conference-portland-early-detection">
                      Read the EDX25 Conference Report <ArrowRight className="w-3 h-3 ml-1" />
                    </Link></Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Animated Logo Video Section */}
      <section className="py-12 md:py-16 bg-gradient-to-b from-light to-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="relative rounded-2xl border border-[#e8e5dc] bg-white p-6 md:p-8">
              <div className="relative mx-auto w-40 pb-8 md:w-48">
                <div className="aspect-square overflow-hidden rounded-full border-4 border-primary/10 shadow-lg">
                  <video
                    ref={videoRef}
                    src={canaryAnimatedVideo}
                    preload="none"
                    poster="/favicon.webp"
                    loop
                    muted
                    playsInline
                    aria-label="Animated Canary Foundation logo"
                    className="h-full w-full object-cover"
                    onPlay={() => {
                      setIsVideoPlaying(true);
                      trackVideo("play", "canary_animated_logo");
                    }}
                    onPause={() => {
                      setIsVideoPlaying(false);
                      trackVideo("pause", "canary_animated_logo");
                    }}
                    onEnded={() => trackVideo("complete", "canary_animated_logo")}
                  >
                    <source src={canaryAnimatedVideo} type="video/mp4" />
                    Your browser does not support the video element.
                  </video>
                </div>
                <button
                  type="button"
                  className="absolute -bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-dark shadow-md hover:bg-gray-50"
                  aria-label={isVideoPlaying ? "Pause logo animation" : "Play logo animation"}
                  onClick={() => setIsVideoPlaying((isPlaying) => !isPlaying)}
                >
                  {isVideoPlaying ? (
                    <Pause aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Play aria-hidden="true" className="h-4 w-4" />
                  )}
                  {isVideoPlaying ? "Pause" : "Play"}
                </button>
              </div>

              <div className="mt-6">
                <p className="text-gray-600 text-sm md:text-base">
                  Advancing early cancer detection through innovative research and collaboration
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

        </details>
      </div>
    </>
  );
}
