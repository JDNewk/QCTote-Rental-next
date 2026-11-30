import { NextResponse } from "next/server";
import { FacebookPostStatus } from "@/generated/prisma/client";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";
import { articleJsonLd, validateArticleInput } from "@/lib/manualArticle";

type RouteContext = {
  params: Promise<{ externalId: string }>;
};

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  try {
    const { externalId } = await params;
    const body = await request.json();
    const action = String(body?.action ?? "");
    const prisma = getPrisma();
    const article = await prisma.article.findUnique({ where: { externalId } });

    if (!article) {
      return NextResponse.json(
        { error: "The article was not found." },
        { status: 404 },
      );
    }

    if (
      action !== "publishNow" &&
      action !== "setFacebookApproval"
    ) {
      return NextResponse.json(
        { error: "The calendar article action is not supported." },
        { status: 400 },
      );
    }

    if (
      action === "setFacebookApproval" &&
      article.facebookPostStatus === FacebookPostStatus.POSTED
    ) {
      return NextResponse.json(
        { error: "Facebook approval cannot be changed after the post is published." },
        { status: 400 },
      );
    }

    const facebookPostingEnabled =
      action === "setFacebookApproval"
        ? body?.facebookPostingEnabled === true
        : article.facebookPostingEnabled;

    const fields = validateArticleInput({
      title: article.title,
      slug: article.slug,
      contentHtml: article.contentHtml,
      subtitle: article.subtitle,
      category: article.category,
      authorName: article.authorName,
      imageUrl: article.imageUrl,
      readTime: article.readTime,
      metaTitle: article.metaTitle,
      metaDescription: article.metaDescription,
      publishedAt:
        action === "publishNow" ? new Date().toISOString() : article.publishedAt,
      revisedAt: article.revisedAt,
      facebookBlurb: article.facebookBlurb,
      facebookPostingEnabled,
      facebookPostStatus: article.facebookPostStatus,
    });

    const shouldResetFacebookPostMetadata =
      fields.facebookPostStatus === FacebookPostStatus.PENDING &&
      article.facebookPostStatus !== FacebookPostStatus.POSTED;

    const updated = await prisma.article.update({
      where: { externalId },
      data: {
        ...fields,
        jsonLdSchema: articleJsonLd(fields),
        ...(shouldResetFacebookPostMetadata
          ? {
              facebookPostId: null,
              facebookPostUrl: null,
              facebookPostedAt: null,
              facebookLastAttemptAt: null,
              facebookPostError: null,
            }
          : {}),
      },
      select: {
        externalId: true,
        publishedAt: true,
        facebookPostingEnabled: true,
        facebookPostStatus: true,
      },
    });

    return NextResponse.json({ ok: true, ...updated });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "The article could not be updated.",
      },
      { status: 400 },
    );
  }
}
