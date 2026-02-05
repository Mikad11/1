export type MobileScreen = {
  name: string;
  icon: string;
  supportsOfflineDrafts?: boolean;
};

export const mobileScreens: MobileScreen[] = [
  { name: "Feed", icon: "home" },
  { name: "Explore", icon: "search" },
  { name: "Create", icon: "plus-square", supportsOfflineDrafts: true },
  { name: "Reels", icon: "clapperboard" },
  { name: "Messages", icon: "message-circle" },
  { name: "Profile", icon: "user" },
  { name: "Admin", icon: "shield" }
];
