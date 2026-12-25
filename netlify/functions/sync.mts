import { getStore, getDeployStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

interface SyncRecord {
  pinHash: string;
  data: Record<string, unknown>;
  updatedAt: number;
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function openProgressStore(context: Context) {
  const deployCtx = context.deploy?.context;
  if (deployCtx && deployCtx !== "production") {
    return getDeployStore("learning-island-progress");
  }
  return getStore({ name: "learning-island-progress", consistency: "strong" });
}

export default async (req: Request, context: Context) => {
  if (req.method === "GET") {
    return Response.json({ ok: true, service: "learning-island-sync" });
  }
  if (req.method !== "POST") {
    return Response.json({ error: "Method not allowed" }, { status: 405 });
  }

  let body: {
    action?: string;
    grade?: string;
    name?: string;
    pin?: string;
    data?: Record<string, unknown>;
  };

  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "無效的請求格式" }, { status: 400 });
  }

  const action = body.action;
  const grade = body.grade === "g1" || body.grade === "g6" ? body.grade : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const pin = typeof body.pin === "string" ? body.pin.trim() : "";

  if (!grade || !name || name.length > 20 || pin.length < 4 || pin.length > 16) {
    return Response.json(
      { error: "請輸入名字（1～20 字）與至少 4 碼的專屬密碼" },
      { status: 400 }
    );
  }

  const key = `${grade}/${await sha256Hex(name.toLowerCase())}`;
  const pinHash = await sha256Hex(`li-pin:${grade}:${name.toLowerCase()}:${pin}`);
  const store = openProgressStore(context);

  try {
    const existing = (await store.get(key, { type: "json" })) as SyncRecord | null;

    if (action === "load") {
      if (!existing) {
        return Response.json({ ok: true, found: false });
      }
      if (existing.pinHash !== pinHash) {
        return Response.json(
          { error: "密碼不正確喔！請確認原本設定的專屬密碼。" },
          { status: 403 }
        );
      }
      return Response.json({
        ok: true,
        found: true,
        data: existing.data,
        updatedAt: existing.updatedAt,
      });
    }

    if (action === "save") {
      if (!body.data || typeof body.data !== "object") {
        return Response.json({ error: "缺少進度資料" }, { status: 400 });
      }
      if (existing && existing.pinHash !== pinHash) {
        return Response.json(
          { error: "這個名字已經有人設過密碼囉！請輸入原本的密碼，或換一個名字。" },
          { status: 403 }
        );
      }
      const record: SyncRecord = {
        pinHash,
        data: body.data,
        updatedAt: Date.now(),
      };
      await store.setJSON(key, record);
      return Response.json({ ok: true, updatedAt: record.updatedAt });
    }

    return Response.json({ error: "不支援的操作" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "雲端存取失敗";
    return Response.json({ error: `雲端存取暫時失敗：${message}` }, { status: 500 });
  }
};

export const config: Config = {
  path: "/api/sync",
  method: ["GET", "POST"],
};
