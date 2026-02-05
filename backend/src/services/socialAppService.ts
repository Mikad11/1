import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type SupportedLocale =
  | "ar" | "en" | "fr" | "de" | "es" | "it" | "pt" | "tr" | "ru" | "uk"
  | "fa" | "ur" | "hi" | "bn" | "zh" | "ja" | "ko" | "id" | "ms" | "th"
  | "vi" | "nl" | "sv" | "pl" | "ro" | "he" | "cs" | "da" | "no" | "fi";

export type User = {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  locale: SupportedLocale;
  createdAt: string;
};

export type Post = {
  id: string;
  authorId: string;
  caption: string;
  mediaUrls: string[];
  hashtags: string[];
  locale: SupportedLocale;
  createdAt: string;
};

export type Story = {
  id: string;
  authorId: string;
  mediaUrl: string;
  caption?: string;
  expiresAt: string;
};

export type Reel = {
  id: string;
  authorId: string;
  videoUrl: string;
  description: string;
  audioTitle?: string;
  locale: SupportedLocale;
  createdAt: string;
};

export type ChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  body: string;
  locale: SupportedLocale;
  createdAt: string;
};

export type Comment = {
  id: string;
  targetType: "post" | "reel";
  targetId: string;
  authorId: string;
  body: string;
  createdAt: string;
};

export type ReactionType = "like" | "save" | "share";

export type Reaction = {
  id: string;
  targetType: "post" | "reel" | "comment" | "story";
  targetId: string;
  userId: string;
  type: ReactionType;
  createdAt: string;
};

export type MediaType = "image" | "video" | "audio";
export type MediaProcessingStatus = "uploaded" | "queued" | "processing" | "ready" | "failed";

export type MediaAsset = {
  id: string;
  ownerId: string;
  type: MediaType;
  sourceUrl: string;
  processedUrl?: string;
  thumbnailUrl?: string;
  status: MediaProcessingStatus;
  createdAt: string;
  updatedAt: string;
};

export type MediaJob = {
  id: string;
  assetId: string;
  attempts: number;
  status: "queued" | "running" | "done" | "failed";
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
};

type PersistedState = {
  users: User[];
  posts: Post[];
  reels: Reel[];
  stories: Story[];
  messages: ChatMessage[];
  comments: Comment[];
  reactions: Reaction[];
  mediaAssets: MediaAsset[];
  mediaJobs: MediaJob[];
  follows: string[];
  blocks: string[];
};

const supportedLocales = new Set<SupportedLocale>([
  "ar", "en", "fr", "de", "es", "it", "pt", "tr", "ru", "uk",
  "fa", "ur", "hi", "bn", "zh", "ja", "ko", "id", "ms", "th",
  "vi", "nl", "sv", "pl", "ro", "he", "cs", "da", "no", "fi"
]);

const hashPassword = (password: string): string => createHash("sha256").update(password).digest("hex");

const persistenceFile = "backend/data/social-app-state.json";

export class SocialAppService {
  private readonly users = new Map<string, User>();
  private readonly posts: Post[] = [];
  private readonly reels: Reel[] = [];
  private readonly stories: Story[] = [];
  private readonly messages: ChatMessage[] = [];
  private readonly comments: Comment[] = [];
  private readonly reactions: Reaction[] = [];
  private readonly mediaAssets = new Map<string, MediaAsset>();
  private readonly mediaJobs: MediaJob[] = [];
  private readonly follows = new Set<string>();
  private readonly blocks = new Set<string>();

  constructor() {
    this.loadState();
  }

  registerUser(input: { username: string; email: string; password: string; locale?: string }): User {
    if (!input.username || !input.email || !input.password) {
      throw new Error("username, email and password are required");
    }

    const normalizedEmail = input.email.toLowerCase();
    const usernameExists = [...this.users.values()].some((entry) => entry.username === input.username);
    const emailExists = [...this.users.values()].some((entry) => entry.email === normalizedEmail);

    if (usernameExists) {
      throw new Error("username already exists");
    }

    if (emailExists) {
      throw new Error("email already exists");
    }

    const user: User = {
      id: randomUUID(),
      username: input.username,
      email: normalizedEmail,
      passwordHash: hashPassword(input.password),
      locale: this.parseLocale(input.locale),
      createdAt: new Date().toISOString()
    };

    this.users.set(user.id, user);
    this.persistState();
    return user;
  }

  login(input: { email: string; password: string }): { token: string; userId: string; expiresAt: string } {
    const user = [...this.users.values()].find((entry) => entry.email === input.email.toLowerCase());
    if (!user || user.passwordHash !== hashPassword(input.password)) {
      throw new Error("invalid credentials");
    }

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 12).toISOString();
    return {
      token: Buffer.from(`${user.id}:${Date.now()}`).toString("base64"),
      userId: user.id,
      expiresAt
    };
  }

  follow(input: { followerId: string; followingId: string }): { success: true } {
    this.ensureUserExists(input.followerId);
    this.ensureUserExists(input.followingId);

    if (input.followerId === input.followingId) {
      throw new Error("cannot follow yourself");
    }

    this.ensureNotBlocked(input.followerId, input.followingId);
    this.follows.add(`${input.followerId}:${input.followingId}`);
    this.persistState();
    return { success: true };
  }

  block(input: { actorId: string; targetUserId: string }): { success: true } {
    this.ensureUserExists(input.actorId);
    this.ensureUserExists(input.targetUserId);

    this.blocks.add(`${input.actorId}:${input.targetUserId}`);
    this.follows.delete(`${input.actorId}:${input.targetUserId}`);
    this.follows.delete(`${input.targetUserId}:${input.actorId}`);
    this.persistState();
    return { success: true };
  }

  createPost(input: { authorId: string; caption: string; mediaUrls: string[]; hashtags?: string[]; locale?: string }): Post {
    this.ensureUserExists(input.authorId);

    if (!input.mediaUrls.length && !input.caption.trim()) {
      throw new Error("post requires caption or media");
    }

    const post: Post = {
      id: randomUUID(),
      authorId: input.authorId,
      caption: input.caption,
      mediaUrls: input.mediaUrls,
      hashtags: input.hashtags ?? [],
      locale: this.parseLocale(input.locale),
      createdAt: new Date().toISOString()
    };

    this.posts.unshift(post);
    this.persistState();
    return post;
  }

  createReel(input: { authorId: string; videoUrl: string; description: string; audioTitle?: string; locale?: string }): Reel {
    this.ensureUserExists(input.authorId);

    if (!input.videoUrl) {
      throw new Error("videoUrl is required");
    }

    const reel: Reel = {
      id: randomUUID(),
      authorId: input.authorId,
      videoUrl: input.videoUrl,
      description: input.description,
      audioTitle: input.audioTitle,
      locale: this.parseLocale(input.locale),
      createdAt: new Date().toISOString()
    };

    this.reels.unshift(reel);
    this.persistState();
    return reel;
  }

  createStory(input: { authorId: string; mediaUrl: string; caption?: string }): Story {
    this.ensureUserExists(input.authorId);

    if (!input.mediaUrl) {
      throw new Error("mediaUrl is required");
    }

    const story: Story = {
      id: randomUUID(),
      authorId: input.authorId,
      mediaUrl: input.mediaUrl,
      caption: input.caption,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
    };

    this.stories.unshift(story);
    this.persistState();
    return story;
  }

  addComment(input: { targetType: "post" | "reel"; targetId: string; authorId: string; body: string }): Comment {
    this.ensureUserExists(input.authorId);
    if (!input.body.trim()) {
      throw new Error("comment body is required");
    }

    if (input.targetType === "post") {
      this.ensurePostExists(input.targetId);
    } else {
      this.ensureReelExists(input.targetId);
    }

    const comment: Comment = {
      id: randomUUID(),
      targetType: input.targetType,
      targetId: input.targetId,
      authorId: input.authorId,
      body: input.body,
      createdAt: new Date().toISOString()
    };

    this.comments.push(comment);
    this.persistState();
    return comment;
  }

  addReaction(input: { targetType: "post" | "reel" | "comment" | "story"; targetId: string; userId: string; type: ReactionType }): Reaction {
    this.ensureUserExists(input.userId);
    this.ensureTargetExists(input.targetType, input.targetId);

    const existing = this.reactions.find(
      (reaction) =>
        reaction.targetType === input.targetType &&
        reaction.targetId === input.targetId &&
        reaction.userId === input.userId &&
        reaction.type === input.type
    );

    if (existing) {
      return existing;
    }

    const reaction: Reaction = {
      id: randomUUID(),
      targetType: input.targetType,
      targetId: input.targetId,
      userId: input.userId,
      type: input.type,
      createdAt: new Date().toISOString()
    };

    this.reactions.push(reaction);
    this.persistState();
    return reaction;
  }

  uploadMedia(input: { ownerId: string; type: MediaType; sourceUrl: string }): MediaAsset {
    this.ensureUserExists(input.ownerId);

    if (!input.sourceUrl.trim()) {
      throw new Error("sourceUrl is required");
    }

    const now = new Date().toISOString();
    const asset: MediaAsset = {
      id: randomUUID(),
      ownerId: input.ownerId,
      type: input.type,
      sourceUrl: input.sourceUrl,
      status: "uploaded",
      createdAt: now,
      updatedAt: now
    };

    this.mediaAssets.set(asset.id, asset);
    this.persistState();
    return asset;
  }

  enqueueMediaProcessing(input: { assetId: string }): MediaJob {
    const asset = this.mediaAssets.get(input.assetId);
    if (!asset) {
      throw new Error("media asset not found");
    }

    asset.status = "queued";
    asset.updatedAt = new Date().toISOString();

    const now = new Date().toISOString();
    const job: MediaJob = {
      id: randomUUID(),
      assetId: input.assetId,
      attempts: 0,
      status: "queued",
      createdAt: now,
      updatedAt: now
    };

    this.mediaJobs.push(job);
    this.persistState();
    return job;
  }

  processNextMediaJob(): MediaJob {
    const job = this.mediaJobs.find((entry) => entry.status === "queued");
    if (!job) {
      throw new Error("no queued media jobs");
    }

    const asset = this.mediaAssets.get(job.assetId);
    if (!asset) {
      job.status = "failed";
      job.errorMessage = "asset not found";
      job.attempts += 1;
      job.updatedAt = new Date().toISOString();
      this.persistState();
      return job;
    }

    job.status = "running";
    job.attempts += 1;
    job.updatedAt = new Date().toISOString();
    asset.status = "processing";
    asset.updatedAt = new Date().toISOString();

    try {
      asset.processedUrl = `${asset.sourceUrl}?processed=1`;
      if (asset.type === "video" || asset.type === "image") {
        asset.thumbnailUrl = `${asset.sourceUrl}?thumb=1`;
      }
      asset.status = "ready";
      asset.updatedAt = new Date().toISOString();
      job.status = "done";
      job.updatedAt = new Date().toISOString();
      this.persistState();
      return job;
    } catch (error) {
      job.status = "failed";
      job.errorMessage = (error as Error).message;
      job.updatedAt = new Date().toISOString();
      asset.status = "failed";
      asset.updatedAt = new Date().toISOString();
      this.persistState();
      return job;
    }
  }

  processMedia(input: { assetId: string }): MediaAsset {
    this.enqueueMediaProcessing({ assetId: input.assetId });
    this.processNextMediaJob();
    return this.getMediaStatus({ assetId: input.assetId });
  }

  listMediaJobs(): MediaJob[] {
    return [...this.mediaJobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getMediaStatus(input: { assetId: string }): MediaAsset {
    const asset = this.mediaAssets.get(input.assetId);
    if (!asset) {
      throw new Error("media asset not found");
    }

    return asset;
  }

  sendMessage(input: { chatId: string; senderId: string; body: string; locale?: string }): ChatMessage {
    this.ensureUserExists(input.senderId);

    if (!input.chatId || !input.body.trim()) {
      throw new Error("chatId and body are required");
    }

    const message: ChatMessage = {
      id: randomUUID(),
      chatId: input.chatId,
      senderId: input.senderId,
      body: input.body,
      locale: this.parseLocale(input.locale),
      createdAt: new Date().toISOString()
    };

    this.messages.push(message);
    this.persistState();
    return message;
  }

  search(input: { query: string; limit?: number }): { users: User[]; posts: Post[]; reels: Reel[]; hashtags: string[] } {
    const query = input.query.trim().toLowerCase();
    const limit = Math.max(1, Math.min(100, input.limit ?? 20));

    const users = [...this.users.values()].filter((user) => user.username.toLowerCase().includes(query)).slice(0, limit);
    const posts = this.posts
      .filter((post) => post.caption.toLowerCase().includes(query) || post.hashtags.some((tag) => tag.toLowerCase().includes(query)))
      .slice(0, limit);
    const reels = this.reels.filter((reel) => reel.description.toLowerCase().includes(query)).slice(0, limit);
    const hashtags = [...new Set(posts.flatMap((post) => post.hashtags))].slice(0, limit);

    return { users, posts, reels, hashtags };
  }

  getFeed(input: { viewerId?: string; limit?: number }): { posts: Post[]; reels: Reel[]; stories: Story[] } {
    const now = new Date().toISOString();
    const limit = Math.max(1, Math.min(100, input.limit ?? 25));

    if (!input.viewerId) {
      return {
        posts: this.posts.slice(0, limit),
        reels: this.reels.slice(0, limit),
        stories: this.stories.filter((story) => story.expiresAt > now).slice(0, limit)
      };
    }

    this.ensureUserExists(input.viewerId);

    const followedAuthors = new Set(
      [...this.follows]
        .filter((entry) => entry.startsWith(`${input.viewerId}:`))
        .map((entry) => entry.split(":")[1])
    );

    const posts = this.posts.filter((post) => followedAuthors.has(post.authorId) || post.authorId === input.viewerId).slice(0, limit);
    const reels = this.reels.filter((reel) => followedAuthors.has(reel.authorId) || reel.authorId === input.viewerId).slice(0, limit);
    const stories = this.stories
      .filter((story) => story.expiresAt > now && (followedAuthors.has(story.authorId) || story.authorId === input.viewerId))
      .slice(0, limit);

    return { posts, reels, stories };
  }

  getAdminStats(): Record<string, number> {
    return {
      users: this.users.size,
      posts: this.posts.length,
      reels: this.reels.length,
      stories: this.stories.length,
      comments: this.comments.length,
      reactions: this.reactions.length,
      messages: this.messages.length,
      mediaAssets: this.mediaAssets.size,
      mediaJobs: this.mediaJobs.length
    };
  }

  private parseLocale(locale?: string): SupportedLocale {
    if (!locale) {
      return "en";
    }

    if (!supportedLocales.has(locale as SupportedLocale)) {
      throw new Error(`unsupported locale: ${locale}`);
    }

    return locale as SupportedLocale;
  }

  private ensureUserExists(userId: string): void {
    if (!this.users.has(userId)) {
      throw new Error("user not found");
    }
  }

  private ensurePostExists(postId: string): void {
    if (!this.posts.some((post) => post.id === postId)) {
      throw new Error("post not found");
    }
  }

  private ensureReelExists(reelId: string): void {
    if (!this.reels.some((reel) => reel.id === reelId)) {
      throw new Error("reel not found");
    }
  }

  private ensureStoryExists(storyId: string): void {
    if (!this.stories.some((story) => story.id === storyId)) {
      throw new Error("story not found");
    }
  }

  private ensureCommentExists(commentId: string): void {
    if (!this.comments.some((comment) => comment.id === commentId)) {
      throw new Error("comment not found");
    }
  }

  private ensureTargetExists(targetType: "post" | "reel" | "comment" | "story", targetId: string): void {
    if (targetType === "post") {
      this.ensurePostExists(targetId);
      return;
    }

    if (targetType === "reel") {
      this.ensureReelExists(targetId);
      return;
    }

    if (targetType === "story") {
      this.ensureStoryExists(targetId);
      return;
    }

    this.ensureCommentExists(targetId);
  }

  private ensureNotBlocked(actorId: string, targetId: string): void {
    if (this.blocks.has(`${actorId}:${targetId}`) || this.blocks.has(`${targetId}:${actorId}`)) {
      throw new Error("follow blocked due to privacy action");
    }
  }

  private loadState(): void {
    if (!existsSync(persistenceFile)) {
      return;
    }

    const parsed = JSON.parse(readFileSync(persistenceFile, "utf8")) as PersistedState;

    for (const user of parsed.users ?? []) this.users.set(user.id, user);
    this.posts.push(...(parsed.posts ?? []));
    this.reels.push(...(parsed.reels ?? []));
    this.stories.push(...(parsed.stories ?? []));
    this.messages.push(...(parsed.messages ?? []));
    this.comments.push(...(parsed.comments ?? []));
    this.reactions.push(...(parsed.reactions ?? []));
    for (const asset of parsed.mediaAssets ?? []) this.mediaAssets.set(asset.id, asset);
    this.mediaJobs.push(...(parsed.mediaJobs ?? []));
    for (const follow of parsed.follows ?? []) this.follows.add(follow);
    for (const block of parsed.blocks ?? []) this.blocks.add(block);
  }

  private persistState(): void {
    mkdirSync(dirname(persistenceFile), { recursive: true });
    const state: PersistedState = {
      users: [...this.users.values()],
      posts: this.posts,
      reels: this.reels,
      stories: this.stories,
      messages: this.messages,
      comments: this.comments,
      reactions: this.reactions,
      mediaAssets: [...this.mediaAssets.values()],
      mediaJobs: this.mediaJobs,
      follows: [...this.follows],
      blocks: [...this.blocks]
    };
    writeFileSync(persistenceFile, JSON.stringify(state, null, 2));
  }
}
