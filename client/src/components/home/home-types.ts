import type { Dispatch, Ref, SetStateAction } from "react";
import type { LucideIcon } from "lucide-react";

export type TimelineEvent = {
  year: number;
  title: string;
  description: string;
};

export type HeroImage = {
  src: string;
  alt: string;
  title: string;
};

export type ProgramCard = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
};

export type HomeInteractiveProps = {
  timelineEvents: TimelineEvent[];
  selectedTimelineItem: number;
  setSelectedTimelineItem: Dispatch<SetStateAction<number>>;
  videoRef: Ref<HTMLVideoElement>;
  isVideoPlaying: boolean;
  setIsVideoPlaying: Dispatch<SetStateAction<boolean>>;
  programCards: ProgramCard[];
  heroImages: HeroImage[];
  currentSlide: number;
  setCurrentSlide: Dispatch<SetStateAction<number>>;
  nextSlide: () => void;
  prevSlide: () => void;
  isCarouselPlaying: boolean;
  setIsCarouselPlaying: Dispatch<SetStateAction<boolean>>;
};
