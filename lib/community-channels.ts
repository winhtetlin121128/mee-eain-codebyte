export const communityChannels = [
  { id: "general", label: "General", icon: "◇" },
  { id: "question-of-the-week", label: "Question of the Week", icon: "✦" },
  { id: "introductions", label: "Introductions", icon: "◉" },
  { id: "web-development", label: "Web Development", icon: "⌘" },
  { id: "tech-news", label: "Tech News", icon: "▤" },
  { id: "career", label: "Career", icon: "↗" },
  { id: "memes", label: "Memes", icon: "☻" },
  { id: "pets", label: "Pets", icon: "♡" },
  { id: "bug-reports", label: "Bug Reports", icon: "⚠" },
  { id: "project-showcase", label: "Project Showcase", icon: "▣" },
] as const;

export type CommunityChannelId = (typeof communityChannels)[number]["id"];

export function getCommunityChannel(id: string) {
  return communityChannels.find((channel) => channel.id === id) ?? communityChannels[0];
}

export function getQuestionChannel(tags: string[]) {
  const channelTag = tags.find((tag) => tag.startsWith("channel:"));
  return getCommunityChannel(channelTag?.slice("channel:".length) ?? "general");
}
