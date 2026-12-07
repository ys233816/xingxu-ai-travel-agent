// Returning false from onEvent stops reading after a terminal event.
export async function readSSE(body, onEvent) {
  if (!body) throw new Error("响应缺少流式内容");
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let pending = "";
  let event = "message";
  let data = [];
  async function line(value) {
    if (value === "") {
      const keepReading = data.length ? await onEvent({ event, data: data.join("\n") }) : undefined;
      event = "message";
      data = [];
      return keepReading;
    }
    if (value.startsWith(":")) return;
    const colon = value.indexOf(":");
    const field = colon < 0 ? value : value.slice(0, colon);
    const raw = colon < 0 ? "" : value.slice(colon + 1);
    const content = raw.startsWith(" ") ? raw.slice(1) : raw;
    if (field === "event") event = content;
    if (field === "data") data.push(content);
  }
  try {
    while (true) {
      const { done, value } = await reader.read();
      pending += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let end;
      while ((end = pending.search(/[\r\n]/)) !== -1) {
        if (pending[end] === "\r" && end === pending.length - 1 && !done) break;
        const length = pending[end] === "\r" && pending[end + 1] === "\n" ? 2 : 1;
        if (await line(pending.slice(0, end)) === false) return;
        pending = pending.slice(end + length);
      }
      if (done) break;
    }
    // Do not silently accept a response cut off mid-frame.
    if (pending || data.length) throw new Error("流式连接提前中断，请重试");
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
