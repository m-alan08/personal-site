import { site } from "../content/site";
import { localLinks } from "./links";

export const navigation = [
  { id: "home", label: site.navigation.home, href: localLinks.home },
  {
    id: "projects",
    label: site.navigation.projects,
    href: localLinks.projects,
  },
  { id: "writing", label: site.navigation.writing, href: localLinks.writing },
] as const;

export function activeNavigation(pathname: string): string {
  const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
  const match = navigation
    .filter((item) => item.id !== "home" && path.startsWith(item.href))
    .at(0);
  if (match) return match.id;
  return path === localLinks.home ? "home" : "";
}
