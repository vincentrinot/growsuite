import { db } from "@/lib/db";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const original = new URL(request.url).searchParams.has("original");
  const photo = await db.photo.findUnique({
    where: { id },
    select: { mime: true, demoPath: true, original, thumbnail: !original },
  });
  if (!photo) return new Response(null, { status: 404 });
  if (photo.demoPath?.startsWith("/demo/") && /^\/demo\/[a-z-]+\.webp$/.test(photo.demoPath)) return Response.redirect(new URL(photo.demoPath, request.url));
  const bytes = original ? photo.original : photo.thumbnail;
  if (!bytes) return new Response(null, { status: 404 });
  const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/heic", "image/tiff"];
  const mime = imageTypes.includes(photo.mime) ? photo.mime : "application/octet-stream";
  return new Response(new Uint8Array(bytes), { headers: {
    "Content-Type": original ? mime : "image/webp", "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=86400",
  } });
}
