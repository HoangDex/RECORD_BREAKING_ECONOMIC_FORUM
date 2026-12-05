import { apiSuccess } from "@/lib/api-response";
import { siteSettingsService } from "@/features/site-settings/services/site-settings.service";

export async function GET() {
  return apiSuccess(await siteSettingsService.get());
}
