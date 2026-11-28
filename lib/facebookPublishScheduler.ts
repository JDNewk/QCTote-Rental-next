import { AsyncWorkloadsClient } from "@netlify/async-workloads";

export const FACEBOOK_PUBLISH_EVENT = "facebook.article.publish";
export const FACEBOOK_PUBLICATION_DELAY_MS = 5 * 60 * 1000;

type ScheduleFacebookPublishInput = {
  externalId: string;
  publishedAt: Date;
};

export async function scheduleFacebookPublish({
  externalId,
  publishedAt,
}: ScheduleFacebookPublishInput) {
  const normalizedExternalId = externalId.trim();
  if (!normalizedExternalId) {
    throw new Error("An article ID is required to schedule Facebook publishing.");
  }
  if (Number.isNaN(publishedAt.getTime())) {
    throw new Error("A valid publication date is required to schedule Facebook publishing.");
  }

  const delayUntil = Math.max(
    publishedAt.getTime() + FACEBOOK_PUBLICATION_DELAY_MS,
    Date.now() + FACEBOOK_PUBLICATION_DELAY_MS,
  );
  const client = new AsyncWorkloadsClient();
  const result = await client.send(FACEBOOK_PUBLISH_EVENT, {
    data: {
      externalId: normalizedExternalId,
      publishedAt: publishedAt.toISOString(),
    },
    delayUntil,
  });

  if (result.sendStatus !== "succeeded") {
    throw new Error("Netlify did not accept the delayed Facebook publishing event.");
  }

  return {
    eventId: result.eventId,
    scheduledFor: new Date(delayUntil).toISOString(),
  };
}
