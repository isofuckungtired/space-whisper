export type CollegeId =
  | "education"
  | "humanities"
  | "management"
  | "science"
  | "ecology"
  | "arts";

export type ZoneId = "zone1" | "zone2" | "zone3" | "zone4" | "zone5" | "zone6" | "zone7";

export type PanelId =
  | "dept"
  | "advisor"
  | "backpack"
  | "wishing"
  | "profile"
  | "trial"
  | "landmark"
  | "map"
  | "story"
  | null;

export type IdentityTag =
  | "準大一新生"
  | "高中生探險家"
  | "南大在校生"
  | "學長姐"
  | "家長旅人";

export interface DepartmentLink {
  label: string;
  url: string;
  kind?: "official" | "admissions" | "social" | "contact";
}

export interface Department {
  id: string;
  name: string;
  english: string;
  degree: "學士班" | "學位學程";
  tags: string[];
  summary: string;
  careers: string[];
  traits: string[];
  keyCourses: string[];
  highlights?: string[];
  links?: DepartmentLink[];
}

export interface TrialQuestion {
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface College {
  id: CollegeId;
  name: string;
  shortName: string;
  english: string;
  zone: ZoneId;
  color: string;
  softColor: string;
  darkColor: string;
  emoji: string;
  tagline: string;
  description: string;
  npc: {
    name: string;
    title: string;
    quote: string;
    emoji: string;
  };
  departments: Department[];
  trial: {
    title: string;
    subtitle: string;
    questions: TrialQuestion[];
  };
}

export interface WorldZone {
  id: ZoneId;
  name: string;
  shortName: string;
  subtitle: string;
  realWorld: string;
  description: string;
  color: string;
  position: [number, number];
  size: number;
  icon: string;
  colleges: CollegeId[];
}

export interface Landmark {
  id: string;
  zone: ZoneId;
  name: string;
  english: string;
  position: [number, number];
  color: string;
  icon: string;
  description: string;
  funFact: string;
}

export interface AvatarProfile {
  name: string;
  tag: IdentityTag;
  skin: string;
  hair: string;
  hairStyle: "short" | "bob" | "bun" | "beanie";
  outfit: string;
  accent: string;
}

export interface Wish {
  id: string;
  name: string;
  tag: IdentityTag;
  message: string;
  createdAt: string;
  likes: number;
}
