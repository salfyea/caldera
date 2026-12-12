import { api, ok } from "@/lib/http";
export const GET = api(async () => ok({ key: process.env.VAPID_PUBLIC_KEY || null }));
