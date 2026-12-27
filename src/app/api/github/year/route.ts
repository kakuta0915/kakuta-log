import { env } from "@/lib/env";
import { toMessage } from "@/lib/errors";
import { fetchContributions } from "@/lib/github";

export async function GET(request: Request) {
  const year = Number(new URL(request.url).searchParams.get("year"));

  if (!Number.isInteger(year) || year < 1970 || year > 9999) {
    return Response.json(
      { ok: false, message: "指定された年が正しくありません。" },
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
    const result = await fetchContributions(year);

    return Response.json({
      ok: true,
      days: result.days,
      total: result.total,
    });
  } catch (e) {
    console.error("[github/year]", e);
    return Response.json({ ok: false, message: toMessage(e) }, { status: 502 });
  }
}
