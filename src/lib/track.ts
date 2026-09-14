import "server-only";
import { prisma } from "@/lib/prisma";
import { enrichGeo, resolveGeo } from "@/lib/geo";

type TrackInput = {
  req: Request;
  userId: string;
  eventType: "click" | "qr_scan" | "bio_click";
  url: string;
  linkId?: string | null;
  /** override value, default 'qr' for qr_scan */
  referrerOverride?: string;
};

/** يسجّل حدث تحليلات واحداً من بيانات الطلب (جهاز، متصفح، دولة، مدينة، مصدر). */
export async function trackEvent(input: TrackInput) {
  const g = await enrichGeo(input.req);
  return prisma.analyticsEvent.create({
    data: {
      userId: input.userId,
      linkId: input.linkId ?? null,
      eventType: input.eventType,
      url: input.url,
      device: g.device,
      browser: g.browser,
      country: g.country,
      city: g.city,
      referrer: input.referrerOverride ?? g.referrer,
    },
  });
}

export { resolveGeo };
