import { env } from "@/lib/env";
import { toMessage } from "@/lib/errors";
import { fetchCommitsOfDay } from "@/lib/github";

export async function GET(request: Request) {
  const date = new URL(request.url).searchParams.get("date") ?? "";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return Response.json(
      { ok: false, message: "予期しないエラーが発生しました。" },
      { status: 400 },
    );
  }

  if (!env.github()) {
    return Response.json(
      { ok: false, message: "GitHub の環境変数が設定されていません。" },
      { status: 500 },
    );
  }

  try {
    return Response.json({
      ok: true,
      items: await fetchCommitsOfDay(date),
    });
  } catch (e) {
    console.error("[github/day]", e);
    return Response.json({ ok: false, message: toMessage(e) }, { status: 502 });
  }
}
