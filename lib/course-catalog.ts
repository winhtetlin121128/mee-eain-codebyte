import { getYouTubeVideoId } from "@/lib/course-resource";

export type CourseIconName = "shield" | "database" | "code" | "chart" | "terminal" | "robot" | "palette" | "cloud" | "network" | "compass" | "globe" | "atom" | "branch" | "puzzle" | "book";

export function getCourseIcon(title: string, description = ""): CourseIconName {
  const value = `${title} ${description}`.toLowerCase();
  if (/tryhackme|hack the box|security|cyber|pentest|forensic|mitre|threat/.test(value)) return "shield";
  if (/pandas|power bi|data science|data analysis|analytics/.test(value)) return "chart";
  if (/machine learning|generative ai|genai|agentic|\bai\b|fast\.ai|andrew ng|cs229/.test(value)) return "atom";
  if (/postgres|sql|database/.test(value)) return "database";
  if (/python|numpy/.test(value)) return "code";
  if (/linux|command line|shell/.test(value)) return "terminal";
  if (/javascript|node\.js|react|html|css|c\+\+|mosh|coding|programming|developer/.test(value)) return /react/.test(value) ? "atom" : "code";
  if (/playwright|istqb|software testing|qa analyst|selenium|test automation/.test(value)) return "puzzle";
  if (/figma|ui.?ux|design/.test(value)) return "palette";
  if (/git|github/.test(value)) return "branch";
  if (/data structures|algorithm/.test(value)) return "network";
  if (/robotics|arduino|esp32|mqtt|\bros\b/.test(value)) return "robot";
  if (/network\+|ccna|network engineering/.test(value)) return "network";
  if (/aws|azure|cloud|docker|kubernetes|terraform/.test(value)) return "cloud";
  if (/qgis|gis|geospatial|earth engine|nasa|climate|environment|raster|esg|ghg protocol/.test(value)) return "globe";
  if (/pmp|scrum|agile|startup|business|project management|itil|y combinator/.test(value)) return "compass";
  if (/robot/.test(value)) return "robot";
  if (/course|tutorial|learning/.test(value)) return "book";
  return "code";
}

export type CoursePlatform = { label: string; kind: "video" | "resource" | "path" };

export function getCoursePlatform(title: string, sourceUrl?: string | null): CoursePlatform {
  if (getYouTubeVideoId(sourceUrl ?? null)) return { label: "YouTube", kind: "video" };
  if (!sourceUrl) return { label: "Learning path", kind: "path" };

  const value = `${title} ${sourceUrl}`.toLowerCase();
  if (/programmingwithmosh|\bmosh\b/.test(value)) return { label: "Mosh", kind: "resource" };
  if (/ycombinator|y combinator|startup school/.test(value)) return { label: "Y Combinator", kind: "resource" };
  if (/udemy/.test(value)) return { label: "Udemy", kind: "resource" };
  if (/edx\.org/.test(value)) return { label: "edX", kind: "resource" };
  if (/professormesser/.test(value)) return { label: "Professor Messer", kind: "resource" };
  if (/coursera/.test(value)) return { label: "Coursera", kind: "resource" };
  if (/classcentral/.test(value)) return { label: "Class Central", kind: "resource" };
  if (/freecodecamp/.test(value)) return { label: "freeCodeCamp", kind: "resource" };
  if (/earthdata\.nasa|nasa arset/.test(value)) return { label: "NASA ARSET", kind: "resource" };
  if (/spatialthoughts/.test(value)) return { label: "Spatial Thoughts", kind: "resource" };
  if (/ghgptechassistance|ghg protocol/.test(value)) return { label: "GHG Protocol", kind: "resource" };
  if (/attack\.mitre|mitre/.test(value)) return { label: "MITRE ATT&CK", kind: "resource" };
  if (/tryhackme/.test(value)) return { label: "TryHackMe", kind: "resource" };
  if (/hackthebox|hack the box/.test(value)) return { label: "Hack The Box", kind: "resource" };
  if (/aws\.amazon/.test(value)) return { label: "AWS", kind: "resource" };

  try {
    const host = new URL(sourceUrl).hostname.replace(/^www\./, "");
    const parts = host.split(".");
    return { label: parts.length > 2 ? parts.slice(-2).join(".") : host, kind: "resource" };
  } catch {
    return { label: "Course resource", kind: "resource" };
  }
}

export function getCourseLogoUrls(sourceUrl?: string | null): string[] {
  if (!sourceUrl) return [];
  try {
    const parsed = new URL(sourceUrl);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return [];
    const origin = getYouTubeVideoId(sourceUrl) ? "https://www.youtube.com" : parsed.origin;
    return [`${origin}/apple-touch-icon.png`, `${origin}/favicon.ico`];
  } catch {
    return [];
  }
}
