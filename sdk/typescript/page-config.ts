export interface PageConfig {
  title: string;
  bio: string;
  accent: string;
  bg1: string;
  bg2: string;
  musicUrl: string;
}

export function normalizeConfig(input: Partial<PageConfig> = {}): PageConfig {
  return {
    title: input.title ?? "Your Title",
    bio: input.bio ?? "Your bio appears here.",
    accent: input.accent ?? "#7c4dff",
    bg1: input.bg1 ?? "#0f172a",
    bg2: input.bg2 ?? "#1e293b",
    musicUrl: input.musicUrl ?? ""
  };
}
