export type LearningBook = {
  id: string;
  title: string;
  category: string;
  description: string;
  fileUrl: string;
};

// The PDFs are hosted in the project's UploadThing storage to keep large assets
// out of Git and the application deployment bundle.
export const learningBooks: LearningBook[] = [
  { id: "web-programming-2023", title: "Web Programming 2023", category: "Web development", description: "A practical reference for building websites and web applications.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPSRtKMw0JkFvhEsYD4Hnpc6jSVx2TezoBPMAf" },
  { id: "agentic-coding-volume-2", title: "Agentic Coding · Volume 2", category: "AI & agents", description: "Continue exploring agentic coding techniques and workflows.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CP3xymhqjbku5yLWKTCOFp8oMntfjwcE2lJPmi" },
  { id: "agentic-coding", title: "Agentic Coding", category: "AI & agents", description: "Learn the core ideas behind coding with AI agents.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPdVxqrah4tmCIg3ZykrpiDxA0z1ufHTwVaPRN" },
  { id: "algorithms", title: "Algorithms", category: "Computer science", description: "Explore foundational algorithms and problem-solving methods.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPID6BGM3gRp1Yb60CsBaFOrD8eo23uhTxKZiG" },
  { id: "rest-api-basics", title: "REST API Basics", category: "Web development", description: "A guide to designing and working with REST APIs.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPlMWja5c5IidrhvjbfRzAlWqBE4SMsOLTo27x" },
  { id: "applied-neural-networks", title: "Applied Neural Networks & Deep Learning", category: "AI & data", description: "An introduction to neural networks and deep learning concepts.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPQpBLmkE1ah3FBAlP8o5TSg27MdUitxEmJufI" },
  { id: "bootstrap", title: "Bootstrap", category: "Frontend", description: "Build responsive interfaces with the Bootstrap toolkit.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPbikYRBT9txBgi7AGmc1wIQfOqhR9sepz56TS" },
  { id: "creating-with-ai", title: "Creating with AI", category: "AI & agents", description: "Ideas and methods for creating useful work with AI.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPJLkjOcZzX6xbivHGM0Od9QcWqoK3jetyaCul" },
  { id: "database-basics", title: "Database Basics", category: "Databases", description: "Learn the building blocks of storing and organizing data.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CP1aT14y7sCl5yecQ4Yo0AZE9UqT8jiaz2LvXR" },
  { id: "design-patterns", title: "Design Patterns", category: "Software engineering", description: "Reusable approaches to common software design problems.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPH5P4Dox03ofsYNTVlIkuWLOav7UGg4imZFJD" },
  { id: "figma", title: "Figma", category: "Design", description: "A hands-on reference for interface design and collaboration in Figma.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPvJIpkvai9LUBhlrWkHxq6pnM5JNeZCdoFzcG" },
  { id: "javascript", title: "JavaScript", category: "Programming", description: "A programming reference for the language of the web.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPc4kQpl6bNQlEp3R4OWMt2BhxF8Tc5oXrAPHU" },
  { id: "laravel", title: "Laravel", category: "Backend", description: "Explore the Laravel PHP framework and its application patterns.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPlSEQVmc5IidrhvjbfRzAlWqBE4SMsOLTo27x" },
  { id: "n8n", title: "n8n", category: "Automation", description: "Learn about workflow automation with n8n.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CP1FBwKPsCl5yecQ4Yo0AZE9UqT8jiaz2LvXRK" },
  { id: "openclaw", title: "OpenClaw", category: "AI & agents", description: "A guide to the OpenClaw project and its tools.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPIPW91Q3gRp1Yb60CsBaFOrD8eo23uhTxKZiG" },
  { id: "php", title: "PHP", category: "Programming", description: "Learn the PHP language for server-side web development.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPlZeJ2Tc5IidrhvjbfRzAlWqBE4SMsOLTo27x" },
  { id: "programming-basics", title: "Programming Basics", category: "Programming", description: "Start with core programming concepts and build confidence.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPWEkCeLRDj9r7Y5XUgpuwzBqhFtxPvLKiOEoA" },
  { id: "python-beginners-2025", title: "Python for Beginners · 2025", category: "Programming", description: "A beginner-friendly Python manual and learning reference.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPdAgFWsNh4tmCIg3ZykrpiDxA0z1ufHTwVaPR" },
  { id: "software-engineering", title: "Software Engineering", category: "Software engineering", description: "Foundations and practices for building maintainable software.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CP2G1UDP7sxIuHVjGl3FPnqZrJUKdpDhWRY79o" },
  { id: "sql", title: "SQL", category: "Databases", description: "Learn to query, filter, and work with relational data.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPfCL3tPGMNZhpbBRgvaQ854sTWw7mEKVULS1y" },
  { id: "art-of-prompting", title: "The Art of Prompting", category: "AI & agents", description: "A practical introduction to communicating with AI systems.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CP1agYTYdsCl5yecQ4Yo0AZE9UqT8jiaz2LvXR" },
  { id: "typescript", title: "TypeScript", category: "Programming", description: "Build more reliable JavaScript applications with TypeScript.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPvlOFtrai9LUBhlrWkHxq6pnM5JNeZCdoFzcG" },
  { id: "vibe-coding", title: "Vibe Coding", category: "AI & agents", description: "Explore a creative, AI-assisted approach to software building.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPgyMy6LznxhQ0VtWeOiE9IGKAr1jf4auJmdkZ" },
  { id: "web-development-foundations", title: "Web Development Foundations", category: "Web development", description: "A broad introduction to the foundations of modern web development.", fileUrl: "https://o0y12ry7r0.ufs.sh/f/hCkpSmDTS2CPXGy8W8QpJKV23svXuIaRtfEGe5gkDyz6948W" },
];
