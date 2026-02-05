import { SocialAIAssistant } from "../ai/assistant";
import { resolveLocale, listLocales } from "../i18n/runtime";
import { SocialAppService } from "../services/socialAppService";

const assistant = new SocialAIAssistant("openai");
const service = new SocialAppService();

export type RouteHandler = (payload: Record<string, unknown>) => Promise<unknown>;

export const routes: Record<string, RouteHandler> = {
  "/auth/register": async (payload) =>
    service.registerUser({
      username: String(payload.username ?? ""),
      email: String(payload.email ?? ""),
      password: String(payload.password ?? ""),
      locale: String(payload.locale ?? "en")
    }),

  "/auth/login": async (payload) =>
    service.login({
      email: String(payload.email ?? ""),
      password: String(payload.password ?? "")
    }),

  "/social/follow": async (payload) =>
    service.follow({
      followerId: String(payload.followerId ?? ""),
      followingId: String(payload.followingId ?? "")
    }),

  "/social/block": async (payload) =>
    service.block({
      actorId: String(payload.actorId ?? ""),
      targetUserId: String(payload.targetUserId ?? "")
    }),

  "/feed/get": async (payload) =>
    service.getFeed({
      viewerId: payload.viewerId ? String(payload.viewerId) : undefined,
      limit: Number(payload.limit ?? 25)
    }),

  "/explore/search": async (payload) =>
    service.search({
      query: String(payload.query ?? ""),
      limit: Number(payload.limit ?? 20)
    }),

  "/posts/create": async (payload) =>
    service.createPost({
      authorId: String(payload.authorId ?? ""),
      caption: String(payload.caption ?? ""),
      mediaUrls: Array.isArray(payload.mediaUrls) ? payload.mediaUrls.map((v) => String(v)) : [],
      hashtags: Array.isArray(payload.hashtags) ? payload.hashtags.map((v) => String(v)) : [],
      locale: String(payload.locale ?? "en")
    }),

  "/posts/comment": async (payload) =>
    service.addComment({
      targetType: "post",
      targetId: String(payload.postId ?? ""),
      authorId: String(payload.authorId ?? ""),
      body: String(payload.body ?? "")
    }),

  "/reels/create": async (payload) =>
    service.createReel({
      authorId: String(payload.authorId ?? ""),
      videoUrl: String(payload.videoUrl ?? ""),
      description: String(payload.description ?? ""),
      audioTitle: payload.audioTitle ? String(payload.audioTitle) : undefined,
      locale: String(payload.locale ?? "en")
    }),

  "/reels/comment": async (payload) =>
    service.addComment({
      targetType: "reel",
      targetId: String(payload.reelId ?? ""),
      authorId: String(payload.authorId ?? ""),
      body: String(payload.body ?? "")
    }),

  "/stories/create": async (payload) =>
    service.createStory({
      authorId: String(payload.authorId ?? ""),
      mediaUrl: String(payload.mediaUrl ?? ""),
      caption: payload.caption ? String(payload.caption) : undefined
    }),

  "/reactions/add": async (payload) =>
    service.addReaction({
      targetType: String(payload.targetType ?? "post") as "post" | "reel" | "comment" | "story",
      targetId: String(payload.targetId ?? ""),
      userId: String(payload.userId ?? ""),
      type: String(payload.type ?? "like") as "like" | "save" | "share"
    }),

  "/messages/send": async (payload) =>
    service.sendMessage({
      chatId: String(payload.chatId ?? ""),
      senderId: String(payload.senderId ?? ""),
      body: String(payload.body ?? ""),
      locale: String(payload.locale ?? "en")
    }),

  "/media/upload": async (payload) =>
    service.uploadMedia({
      ownerId: String(payload.ownerId ?? ""),
      type: String(payload.type ?? "image") as "image" | "video" | "audio",
      sourceUrl: String(payload.sourceUrl ?? "")
    }),

  "/media/process": async (payload) => service.processMedia({ assetId: String(payload.assetId ?? "") }),

  "/media/jobs/enqueue": async (payload) => service.enqueueMediaProcessing({ assetId: String(payload.assetId ?? "") }),

  "/media/jobs/process-next": async () => service.processNextMediaJob(),

  "/media/jobs/list": async () => service.listMediaJobs(),

  "/media/status": async (payload) =>
    service.getMediaStatus({
      assetId: String(payload.assetId ?? "")
    }),

  "/i18n/locales": async () => listLocales(),

  "/i18n/resolve": async (payload) => resolveLocale(String(payload.locale ?? "en")),

  "/admin/stats": async () => service.getAdminStats(),

  "/ai/suggest-post": async (payload) =>
    assistant.suggestPost(
      {
        topic: String(payload.topic ?? "Lifestyle"),
        audience: String(payload.audience ?? "Followers"),
        mediaType: "image"
      },
      { locale: String(payload.locale ?? "en"), userId: String(payload.userId ?? "anon") }
    ),

  "/ai/improve-caption": async (payload) =>
    assistant.improveCaption(String(payload.caption ?? ""), {
      locale: String(payload.locale ?? "en"),
      userId: String(payload.userId ?? "anon")
    }),

  "/ai/summarize": async (payload) =>
    assistant.summarizeLongContent(String(payload.content ?? ""), {
      locale: String(payload.locale ?? "en"),
      userId: String(payload.userId ?? "anon")
    }),

  "/ai/hashtags": async (payload) =>
    assistant.suggestHashtags(String(payload.seed ?? "trending"), {
      locale: String(payload.locale ?? "en"),
      userId: String(payload.userId ?? "anon")
    }),

  "/ai/smart-reply": async (payload) =>
    assistant.smartReply(String(payload.content ?? ""), {
      locale: String(payload.locale ?? "en"),
      userId: String(payload.userId ?? "anon")
    }),

  "/ai/translate": async (payload) =>
    assistant.translate(
      String(payload.content ?? ""),
      String(payload.sourceLocale ?? "en"),
      String(payload.targetLocale ?? "ar")
    ),

  "/ai/moderate": async (payload) => assistant.moderate(String(payload.content ?? ""))
};
