export type SectionId = "projects" | "blog" | "writing" | "hobbies" | "about";

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface ExternalLink {
  label: string;
  href: string;
}

export interface ArchitectureNode {
  path: string;
  role: string;
}

export interface Project {
  id: string;
  index: string;
  name: string;
  kind: string;
  tagline: string;
  description: string;
  tags: string[];
  links: ExternalLink[];
  featured?: boolean;
  architecture?: ArchitectureNode[];
}

export interface ReadingItem {
  date: string;
  category: string;
  title: string;
  href: string;
}

export interface WritingColumn extends ExternalLink {
  title: string;
  index: string;
  description: string;
}

export interface Hobby {
  index: string;
  name: string;
  english: string;
  description: string;
  /** Optional OSS/HTTPS image URL. Leave empty to show the built-in artwork slot. */
  image?: string;
  /** Describe the photo for screen readers; falls back to a topic-based label. */
  imageAlt?: string;
}

export interface Experience {
  period: string;
  company: string;
  role: string;
  field: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}
