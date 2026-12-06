import { createFileRoute } from "@tanstack/react-router";
import { channelReply } from "@/lib/civic.functions";
import { allowRequest } from "@/lib/guard";
import type { Lang } from "@/content/lang";

export const Route = createFileRoute("/api/channels/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = process.env.CHANNEL_WEBHOOK_TOKEN;
        if (token && request.headers.get("x-channel-token") !== token) {
          return Response.json({ error: "unauthorized" }, { status: 401 });
        }
        if (!allowRequest("webhook", 40)) {
          return Response.json({ error: "rate" }, { status: 429 });
        }
        let body: { text?: unknown; voice_transcript?: unknown; lang?: unknown } = {};
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "bad_json" }, { status: 400 });
        }
        const text = String(body.voice_transcript ?? body.text ?? "");
        const lang = (["en", "pcm", "ig", "ha", "yo"] as const).includes(body.lang as Lang) ? (body.lang as Lang) : "en";
        const result = channelReply(text, lang);
        return Response.json({ reply: result.reply, stored_phone: false });
      },
    },
  },
});
