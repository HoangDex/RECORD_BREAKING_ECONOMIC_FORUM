import { readPublicContentRevision } from "@/lib/content-revision";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";

export async function GET() {
  try {
    const revision = await readPublicContentRevision();
    const { updateToast } = await getPublicSiteSettings();
    return Response.json({ revision, updateToast }, {
      headers: {
        "Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "public, s-maxage=5",
      },
    });
  } catch {
    return Response.json({ error: "Website update check unavailable" }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
