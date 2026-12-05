import { editorialCalendar } from "@/config/editorialCalendar";
import { isAdmin, isSameOrigin } from "@/lib/adminAuth";
import { getPrisma } from "@/lib/prisma";
import { gatherSearchConsoleEvidence } from "@/lib/searchConsole";
import {
  getStoredSearchEvidence,
  saveStoredSearchEvidence,
} from "@/lib/searchEvidenceStore";

const json = (data: unknown, status = 200) => Response.json(data, { status });

type Context = { params: Promise<{ plan: string }> };

type EvidenceTarget = {
  slug: string;
  title: string | null;
};

async function targetFor(context: Context): Promise<EvidenceTarget> {
  const { plan } = await context.params;
  const slug = decodeURIComponent(plan);

  const calendarItem = editorialCalendar.find((item) => item.slug === slug);
  if (calendarItem) {
    return { slug, title: calendarItem.title };
  }

  const article = await getPrisma().article.findUnique({
    where: { slug },
    select: { title: true },
  });

  return {
    slug,
    title: article ? article.title?.trim() || "Untitled article" : null,
  };
}

export async function GET(_request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);

  const { slug, title } = await targetFor(context);
  if (!title) {
    return json({ error: "Article or planned opportunity not found." }, 404);
  }

  return json({ ok: true, snapshot: await getStoredSearchEvidence(slug) });
}

export async function POST(request: Request, context: Context) {
  if (!(await isAdmin())) return json({ error: "Unauthorized." }, 401);
  if (!isSameOrigin(request)) return json({ error: "Invalid origin." }, 403);

  const { slug, title } = await targetFor(context);
  if (!title) {
    return json({ error: "Article or planned opportunity not found." }, 404);
  }

  try {
    const body = await request.json();
    const snapshot = await gatherSearchConsoleEvidence({
      startDate: String(body?.startDate ?? ""),
      endDate: String(body?.endDate ?? ""),
      phrases: Array.isArray(body?.phrases) ? body.phrases : [],
    });

    await saveStoredSearchEvidence(slug, title, snapshot);
    return json({ ok: true, snapshot });
  } catch (error) {
    return json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Search evidence could not be gathered.",
      },
      400,
    );
  }
}
