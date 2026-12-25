export const links = {
  github: "https://github.com/m-alan08",
  xHandle: "alanmozhoor",
  linkedin: "https://www.linkedin.com/in/alan-mozhoor/",
  email: "amozhoor7@gatech.edu",
};

export function newTabAttrs(href: string) {
  return /^https?:\/\/|\.pdf$/.test(href)
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};
}

export function localPath(path = ""): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

export const localLinks = {
  home: localPath(),
  projects: localPath("projects/"),
  writing: localPath("writing/"),
  livePolicy: `${localPath("projects/live-arm-policy/")}#demo`,
  blockPolicy: `${localPath("projects/block-navigation-policy/")}#demo`,
  notFound: localPath("404.html"),
  favicon: localPath("favicon.svg"),
  sitemap: localPath("sitemap.xml"),
  skip: "#main-content",
};

export const optionalLinks = {
  x: links.xHandle ? `https://x.com/${links.xHandle.replace(/^@/, "")}` : "",
  email: links.email ? `mailto:${links.email}` : "",
};

export interface SocialLink {
  kind: "github" | "x" | "linkedin" | "email";
  label: string;
  href: string;
  display: string;
}

export const socialLinks: SocialLink[] = (
  [
    {
      kind: "github",
      label: "GitHub",
      href: links.github,
      display: "github.com/m-alan08",
    },
    {
      kind: "x",
      label: "X",
      href: optionalLinks.x,
      display: links.xHandle ? `@${links.xHandle.replace(/^@/, "")}` : "",
    },
    {
      kind: "linkedin",
      label: "LinkedIn",
      href: links.linkedin,
      display: "linkedin.com/in/alan-mozhoor",
    },
    {
      kind: "email",
      label: "Email",
      href: optionalLinks.email,
      display: links.email,
    },
  ] satisfies SocialLink[]
).filter((link) => link.href);

export function projectLink(slug: string): string {
  return localPath(`projects/${slug}/`);
}

export function shareImageLink(slug: string): string {
  return localPath(`og/${slug}.png`);
}
