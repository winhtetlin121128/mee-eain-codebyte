import { getYouTubeVideoId } from "@/lib/course-resource";

export type OfficialLogo = { url: string; slug: string; label: string };
export type PlatformOfficialLogo = { label: string; domain: string; logoUrl: string; fallbackUrls: string[] };
export type CourseBrandMetadata = { courseLogoUrl: string; techSlug: string; platformLogoUrl: string; platformDomain: string };

const devicon = (slug: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${slug}/${slug}-original.svg`;
const simpleIcon = (slug: string, color: string) => `https://cdn.simpleicons.org/${slug}/${color}`;
const faviconUrls = (domain: string) => [
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`,
  `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
  `https://${domain}/favicon.ico`,
  `https://${domain}/apple-touch-icon.png`,
];

const brandMappings: Array<{ slug: string; label: string; pattern: RegExp; url: string }> = [
  { slug: "javascript", label: "JavaScript", pattern: /\bjavascript\b/, url: devicon("javascript") },
  { slug: "cplusplus", label: "C++", pattern: /c\+\+|\bcpp\b/, url: devicon("cplusplus") },
  { slug: "pandas", label: "Pandas", pattern: /\bpandas\b/, url: devicon("pandas") },
  { slug: "scikitlearn", label: "scikit-learn", pattern: /scikit[ -]?learn/, url: devicon("scikitlearn") },
  { slug: "tensorflow", label: "TensorFlow", pattern: /tensorflow/, url: devicon("tensorflow") },
  { slug: "pytorch", label: "PyTorch", pattern: /pytorch/, url: devicon("pytorch") },
  { slug: "python", label: "Python", pattern: /\bpython\b|\bnumpy\b/, url: devicon("python") },
  { slug: "postgresql", label: "PostgreSQL", pattern: /postgres(?:ql)?/, url: devicon("postgresql") },
  { slug: "react", label: "React", pattern: /\breact\b/, url: devicon("react") },
  { slug: "playwright", label: "Playwright", pattern: /playwright/, url: devicon("playwright") },
  { slug: "figma", label: "Figma", pattern: /figma/, url: devicon("figma") },
  { slug: "linux", label: "Linux", pattern: /\blinux\b|command line/, url: devicon("linux") },
  { slug: "amazonwebservices", label: "AWS", pattern: /\baws\b|amazon web services/, url: devicon("amazonwebservices") },
  { slug: "docker", label: "Docker", pattern: /docker/, url: devicon("docker") },
  { slug: "github", label: "GitHub", pattern: /github/, url: simpleIcon("github", "ffffff") },
  { slug: "git", label: "Git", pattern: /\bgit\b/, url: devicon("git") },
  { slug: "comptia", label: "CompTIA", pattern: /comptia|security\+|network\+/, url: simpleIcon("comptia", "e5243b") },
  { slug: "tryhackme", label: "TryHackMe", pattern: /tryhackme/, url: simpleIcon("tryhackme", "c11111") },
  { slug: "hackthebox", label: "Hack The Box", pattern: /hack\s*the\s*box|hackthebox/, url: simpleIcon("hackthebox", "9fef00") },
  { slug: "mitreattck", label: "MITRE ATT&CK", pattern: /mitre\s*att&?ck|\bmitre\b/, url: simpleIcon("mitreattck", "ffffff") },
  { slug: "ycombinator", label: "Y Combinator", pattern: /y\s*combinator|startup school/, url: simpleIcon("ycombinator", "ff4000") },
  { slug: "nasa", label: "NASA", pattern: /\bnasa\b|arset/, url: simpleIcon("nasa", "e03c31") },
  { slug: "google", label: "Google Earth Engine", pattern: /google earth engine|\bearth engine\b/, url: simpleIcon("google", "4285f4") },
  { slug: "powerbi", label: "Power BI", pattern: /power\s*bi/, url: simpleIcon("powerbi", "f2c811") },
  { slug: "microsoftexcel", label: "Microsoft Excel", pattern: /spreadsheet|\bexcel\b/, url: simpleIcon("microsoftexcel", "217346") },
  { slug: "html5", label: "HTML5", pattern: /\bhtml\b|\bhtml5\b/, url: devicon("html5") },
  { slug: "azure", label: "Microsoft Azure", pattern: /\bazure\b/, url: devicon("azure") },
  { slug: "kubernetes", label: "Kubernetes", pattern: /kubernetes/, url: devicon("kubernetes") },
  { slug: "terraform", label: "Terraform", pattern: /terraform/, url: devicon("terraform") },
  { slug: "arduino", label: "Arduino", pattern: /arduino|esp32/, url: devicon("arduino") },
  { slug: "qgis", label: "QGIS", pattern: /\bqgis\b|geopandas|geospatial|\bgis\b/, url: devicon("qgis") },
  { slug: "nodejs", label: "Node.js", pattern: /node\.js|nodejs|express\.js/, url: devicon("nodejs") },
  { slug: "fastai", label: "fast.ai", pattern: /fast\.ai/, url: simpleIcon("fastai", "00a98f") },
  { slug: "cisco", label: "Cisco", pattern: /\bccna\b|cisco/, url: devicon("cisco") },
  { slug: "ros", label: "ROS", pattern: /\bros\b|robot operating system/, url: simpleIcon("ros", "22314e") },
  { slug: "programmingwithmosh", label: "Programming with Mosh", pattern: /programming with mosh|\bmosh\b/, url: "https://www.google.com/s2/favicons?domain=programmingwithmosh.com&sz=128" },
];

const platformMappings: Array<{ pattern: RegExp; label: string; domain: string; logoUrl: string }> = [
  { pattern: /youtube|youtu\.be/, label: "YouTube", domain: "youtube.com", logoUrl: simpleIcon("youtube", "ff0033") },
  { pattern: /programming with mosh|\bmosh\b/, label: "Programming with Mosh", domain: "programmingwithmosh.com", logoUrl: "https://www.google.com/s2/favicons?domain=programmingwithmosh.com&sz=128" },
  { pattern: /tryhackme/, label: "TryHackMe", domain: "tryhackme.com", logoUrl: simpleIcon("tryhackme", "c11111") },
  { pattern: /hack\s*the\s*box|hackthebox/, label: "Hack The Box", domain: "hackthebox.com", logoUrl: simpleIcon("hackthebox", "9fef00") },
  { pattern: /comptia/, label: "CompTIA", domain: "comptia.org", logoUrl: simpleIcon("comptia", "e5243b") },
  { pattern: /professormesser/, label: "Professor Messer", domain: "professormesser.com", logoUrl: "https://www.google.com/s2/favicons?domain=professormesser.com&sz=128" },
  { pattern: /mitre/, label: "MITRE ATT&CK", domain: "attack.mitre.org", logoUrl: simpleIcon("mitreattck", "ffffff") },
  { pattern: /ycombinator|y combinator|startup school/, label: "Y Combinator Startup School", domain: "ycombinator.com", logoUrl: simpleIcon("ycombinator", "ff4000") },
  { pattern: /nasa|arset/, label: "NASA ARSET", domain: "nasa.gov", logoUrl: simpleIcon("nasa", "e03c31") },
  { pattern: /earth engine/, label: "Google Earth Engine", domain: "earthengine.google.com", logoUrl: simpleIcon("google", "4285f4") },
  { pattern: /ghg protocol/, label: "GHG Protocol", domain: "ghgprotocol.org", logoUrl: "https://www.google.com/s2/favicons?domain=ghgprotocol.org&sz=128" },
  { pattern: /freecodecamp/, label: "freeCodeCamp", domain: "freecodecamp.org", logoUrl: simpleIcon("freecodecamp", "0a0a23") },
  { pattern: /coursera/, label: "Coursera", domain: "coursera.org", logoUrl: simpleIcon("coursera", "0056d2") },
  { pattern: /edx\.org|\bedx\b/, label: "edX", domain: "edx.org", logoUrl: simpleIcon("edx", "02262b") },
  { pattern: /classcentral/, label: "Class Central", domain: "classcentral.com", logoUrl: "https://www.google.com/s2/favicons?domain=classcentral.com&sz=128" },
  { pattern: /spatialthoughts/, label: "Spatial Thoughts", domain: "spatialthoughts.com", logoUrl: "https://www.google.com/s2/favicons?domain=spatialthoughts.com&sz=128" },
  { pattern: /cursa|edureka/, label: "Cursa / Edureka", domain: "cursa.app", logoUrl: "https://www.google.com/s2/favicons?domain=cursa.app&sz=128" },
  { pattern: /simplilearn/, label: "Simplilearn", domain: "simplilearn.com", logoUrl: "https://www.google.com/s2/favicons?domain=simplilearn.com&sz=128" },
  { pattern: /intellipaat/, label: "Intellipaat", domain: "intellipaat.com", logoUrl: "https://www.google.com/s2/favicons?domain=intellipaat.com&sz=128" },
  { pattern: /northwestern/, label: "Northwestern University", domain: "northwestern.edu", logoUrl: "https://www.google.com/s2/favicons?domain=northwestern.edu&sz=128" },
];

function normalizedText(title: string, description = "") { return `${title} ${description}`.toLowerCase(); }
function sourceDomain(sourceUrl?: string | null) {
  if (!sourceUrl) return "";
  try { const parsed = new URL(sourceUrl); return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.hostname.replace(/^www\./, "").toLowerCase() : ""; }
  catch { return ""; }
}

export function getPlatformOfficialLogo(title: string, sourceUrl?: string | null): PlatformOfficialLogo {
  const text = normalizedText(title);
  const host = sourceDomain(sourceUrl);
  const isYouTube = Boolean(getYouTubeVideoId(sourceUrl ?? null));
  const exactDomainPlatform = platformMappings.find((item) => host === item.domain || host.endsWith(`.${item.domain}`));
  const contextualPlatform = platformMappings.find((item) => item.pattern.test(text));
  const platform = isYouTube ? platformMappings[0] : exactDomainPlatform ?? contextualPlatform;
  const domain = platform?.domain ?? host;
  const logoUrl = platform?.logoUrl ?? (domain ? faviconUrls(domain)[0] : "");
  return { label: platform?.label ?? (domain || "Course resource"), domain, logoUrl, fallbackUrls: domain ? faviconUrls(domain) : [] };
}

export function getCourseOfficialLogo(title: string, description = "", sourceUrl?: string | null): OfficialLogo {
  const text = normalizedText(title, description);
  const match = brandMappings.find((item) => item.pattern.test(text));
  if (match) return { url: match.url, slug: match.slug, label: match.label };
  const platform = getPlatformOfficialLogo(title, sourceUrl);
  return { url: platform.logoUrl, slug: "", label: platform.label };
}

export function getCourseBrandMetadata(title: string, description = "", sourceUrl?: string | null): CourseBrandMetadata {
  const courseLogo = getCourseOfficialLogo(title, description, sourceUrl);
  const platform = getPlatformOfficialLogo(title, sourceUrl);
  return { courseLogoUrl: courseLogo.url, techSlug: courseLogo.slug, platformLogoUrl: platform.logoUrl, platformDomain: platform.domain };
}

export function getPlatformLogoCandidates(title: string, sourceUrl?: string | null) {
  const platform = getPlatformOfficialLogo(title, sourceUrl);
  return platform.logoUrl ? [platform.logoUrl, ...platform.fallbackUrls.filter((url) => url !== platform.logoUrl)] : platform.fallbackUrls;
}
