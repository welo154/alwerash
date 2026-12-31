import { NextResponse } from "next/server";
import { handleRoute } from "@/server/lib/route";
import { publicGetCoursesMenu } from "@/server/content/public.service";

export const GET = handleRoute(async () => {
  const menu = await publicGetCoursesMenu();
  // The same for every visitor, so the CDN can answer without starting the server.
  return NextResponse.json(menu, {
    headers: { "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" },
  });
});
