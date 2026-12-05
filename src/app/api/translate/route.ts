import type { NextRequest } from "next/server";
import { apiError, apiSuccess, apiValidationError } from "@/lib/api-response";
import { translateRequestSchema, translationService } from "@/features/i18n";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite ? fetchSite === "cross-site" : origin && origin !== request.nextUrl.origin) {
    return apiError("Nguồn yêu cầu dịch không hợp lệ.", 403);
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = translateRequestSchema.safeParse(body);
  if (!parsed.success) return apiValidationError(parsed.error);

  const { texts, source, target } = parsed.data;
  try {
    const result = await translationService.translateBatch(texts, source, target);
    return apiSuccess(result);
  } catch {
    return apiError("Dịch vụ dịch thuật tạm thời gián đoạn.", 503);
  }
}
