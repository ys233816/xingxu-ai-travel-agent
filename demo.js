const data = await fetch(new URL("./demo-data.json", import.meta.url)).then((response) => response.json());
const storageKey = "xingxu:public-demo:chengde:v2";
let sessions;
try { sessions = JSON.parse(localStorage.getItem(storageKey)); } catch {}
if (!Array.isArray(sessions)) sessions = [];
let nextId = Date.now();
const active = new Map();
const clone = (value) => structuredClone(value);
const save = () => localStorage.setItem(storageKey, JSON.stringify(sessions));
const json = (value, status = 200) => Response.json(value, { status });
const now = () => new Date().toISOString();
function create() {
  const session = { id: crypto.randomUUID(), title: "新对话", createdAt: now(), updatedAt: now(), messages: [], memory: [] };
  sessions.unshift(session);
  save();
  return session;
}
function resultFor(message, session, attempt) {
  if (/预订|付款|支付|订酒店/.test(message)) return {
    state: "blocked", message: "当前只提供旅行规划，请前往酒店官方渠道确认房态并预订。",
    nextStep: "可以继续调整行程或查看地图。", plan: null,
  };
  if (!/承德|景点|酒店|保留|少|行程|安排/.test(message)) return {
    state: "clarification", message: "演示版内置承德三日行程，包含景点、餐饮和酒店房型。",
    nextStep: "输入「承德三日」开始体验。", plan: null,
  };
  const previous = [...session.messages].reverse().find((entry) => entry.result?.plan)?.result;
  const result = clone(previous ?? data.result);
  result.plan.version = previous ? previous.plan.version + 1 : 1;
  if (/少|减少/.test(message) && /景点|走路|安排/.test(message)) {
    for (const day of result.plan.days) {
      const attractions = day.items.filter((item) => /景点/.test(item.type));
      if (attractions.length > 1) day.items = day.items.filter((item) => item !== attractions.at(-1) && item.time !== "前往下一景点");
    }
    result.message = "演示调整：每天保留一个主要景点，午晚餐沿用原样例；变化后的交通衔接需在地图复核。";
  } else if (/换.*酒店|酒店.*换/.test(message)) {
    const hotels = result.plan.hotels ?? [];
    const current = result.plan.selectedHotel;
    const alternative = hotels.find((hotel) => hotel.name !== current?.name);
    if (alternative) {
      result.plan.selectedHotel = alternative;
      hotels.forEach((hotel) => { hotel.selected = hotel.name === alternative.name; });
      result.message = "演示调整：切换至历史样例中的另一家酒店，保留景点。房态与价格请在预订前重新核对。";
    } else result.message = "历史样例没有另一家可替换酒店，已保留原候选。";
  } else result.message = attempt ? "已重新呈现承德三日行程。" : data.result.message;
  return result;
}

window.xingxuDemoFetch = async (input, options = {}) => {
  const url = String(input);
  const method = options.method ?? "GET";
  const body = options.body ? JSON.parse(options.body) : {};
  if (url === "/api/health") return json({ ok: true, mode: "demo" });
  if (url === "/api/tools") return json(data.tools);
  if (url === "/api/sessions") {
    if (method === "POST") return json(create(), 201);
    return json({ sessions: sessions.map(({ id, title, createdAt, updatedAt }) => ({ id, title, createdAt, updatedAt })) });
  }
  const route = /^\/api\/sessions\/([^/]+)(?:\/(stop|regenerate|confirm))?$/.exec(url);
  const session = sessions.find((item) => item.id === (route?.[1] ?? body.sessionId));
  if (!session) return json({ error: "会话不存在" }, 404);
  const action = route?.[2];
  if (method === "DELETE") {
    active.get(session.id)?.();
    sessions = sessions.filter((item) => item !== session);
    save();
    return new Response(null, { status: 204 });
  }
  if (action === "stop") { active.get(session.id)?.(); return json(clone(session)); }
  if (action === "confirm") {
    const last = session.messages.at(-1);
    if (last?.id === body.messageId) last.confirmed = true;
    save();
    return json(clone(session));
  }
  if (method === "GET") return json(clone(session));
  if (active.has(session.id)) return json({ error: "正在生成，请先停止。" }, 409);
  if (action === "regenerate") session.messages.pop();
  else {
    session.messages.push({ id: ++nextId, role: "user", content: body.message, status: "complete" });
    if (session.title === "新对话") session.title = body.message.slice(0, 30);
  }
  const question = session.messages.at(-1)?.content;
  const result = resultFor(question, session, action === "regenerate");
  const reply = { id: ++nextId, role: "assistant", status: "generating", content: "", result: null };
  session.messages.push(reply);
  session.updatedAt = now();
  save();
  let timer;
  let streamController;
  let closed = false;
  let position = 0;
  const encoder = new TextEncoder();
  const stop = () => {
    if (closed) return;
    closed = true;
    clearTimeout(timer);
    reply.status = "stopped";
    active.delete(session.id);
    options.signal?.removeEventListener("abort", stop);
    save();
    streamController?.close();
  };
  const stream = new ReadableStream({
    start(controller) {
      streamController = controller;
      active.set(session.id, stop);
      const send = (event, item) => controller.enqueue(encoder.encode("event: " + event + "\ndata: " + JSON.stringify(item) + "\n\n"));
      send("start", { messageId: reply.id });
      const tick = () => {
        if (closed) return;
        if (position < result.message.length) {
          const text = result.message.slice(position, position + 3);
          position += 3;
          reply.content += text;
          save();
          send("delta", { text });
          timer = setTimeout(tick, 45);
        } else {
          reply.status = "complete";
          reply.content = result.message;
          reply.result = result;
          save();
          closed = true;
          active.delete(session.id);
          options.signal?.removeEventListener("abort", stop);
          send("result", result);
          controller.close();
        }
      };
      options.signal?.addEventListener("abort", stop, { once: true });
      if (options.signal?.aborted) stop();
      else timer = setTimeout(tick, 150);
    },
    cancel() { stop(); },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream" } });
};

if (!sessions.length) {
  const session = create();
  session.title = "承德三日 · 行程演示";
  session.messages = [
    { id: ++nextId, role: "user", content: "承德三天，两个人，少走路、吃本地菜", status: "complete" },
    { id: ++nextId, role: "assistant", content: data.result.message, status: "complete", result: clone(data.result) },
  ];
}
for (const session of sessions) {
  for (const message of session.messages) if (message.status === "generating") message.status = "stopped";
}
save();
await import("./app.js");
document.querySelector("#samplePromptButton").addEventListener("click", () => {
  const input = document.querySelector("#messageInput");
  input.value = "2026-12-09去承德玩3天，两个人，情侣出行，想少走路，也想去吃本地菜。";
  input.dispatchEvent(new Event("input"));
});
