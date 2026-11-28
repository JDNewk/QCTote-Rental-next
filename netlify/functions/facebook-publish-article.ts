import {
  asyncWorkloadFn,
  type AsyncWorkloadConfig,
  type AsyncWorkloadEvent,
} from "@netlify/async-workloads";
import { siteUrl } from "../../config/siteMetadata";
import { publishArticleToFacebook } from "../../lib/facebookArticlePublisher";
import { FACEBOOK_PUBLISH_EVENT } from "../../lib/facebookPublishScheduler";
import { getPrisma } from "../../lib/prisma";

type FacebookPublishEventData = {
  externalId?: unknown;
  publishedAt?: unknown;
};

export default asyncWorkloadFn(async (event: AsyncWorkloadEvent) => {
  const data = (event.eventData ?? {}) as FacebookPublishEventData;
  const externalId = String(data.externalId ?? "").trim();
  const expectedPublishedAt = String(data.publishedAt ?? "").trim();
  if (!externalId || !expectedPublishedAt) {
    throw new Error("The Facebook publishing event is missing article data.");
  }

  const article = await getPrisma().article.findUnique({
    where: { externalId },
    select: {
      slug: true,
      publishedAt: true,
      facebookPostingEnabled: true,
      facebookPostStatus: true,
    },
  });
  if (!article) return;

  // Ignore a stale event after an article is unpublished or rescheduled.
  if (
    !article.publishedAt ||
    article.publishedAt.toISOString() !== expectedPublishedAt ||
    !article.facebookPostingEnabled ||
    article.facebookPostStatus !== "PENDING"
  ) {
    return;
  }

  const slug = article.slug?.trim();
  if (!slug) throw new Error("The article does not have a public slug.");

  const articleUrl = new URL(`/blog/${encodeURIComponent(slug)}`, siteUrl);
  const response = await fetch(articleUrl, {
    method: "GET",
    redirect: "follow",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`The public article is not available yet (HTTP ${response.status}).`);
  }

  const result = await publishArticleToFacebook(externalId);
  if (result.outcome === "FAILED") {
    throw new Error(result.message);
  }
});

export const asyncWorkloadConfig: AsyncWorkloadConfig = {
  events: [FACEBOOK_PUBLISH_EVENT],
};
