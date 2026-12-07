import { readSSE } from "./sse.js";
import { travelSheet, travelSheetText } from "./travel-sheet.js";

const apiFetch = window.xingxuDemoFetch ?? window.fetch.bind(window);

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"></path>',
  compass: '<circle cx="12" cy="12" r="9"></circle><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"></path>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"></path><path d="M9 3v15M15 6v15"></path>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path>',
  shield: '<path d="M12 3 4.5 6v5.3c0 4.6 3.2 8.1 7.5 9.7 4.3-1.6 7.5-5.1 7.5-9.7V6L12 3Z"></path><path d="m9 12 2 2 4-4"></path>',
  check: '<path d="m5 12 4 4L19 6"></path>',
  spark: '<path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z"></path><path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"></path>',
  question: '<circle cx="12" cy="12" r="9"></circle><path d="M9.8 9a2.4 2.4 0 1 1 3 2.3c-.8.3-.8.8-.8 1.7M12 17h.01"></path>',
  pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"></path>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"></path>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5"></path><path d="M6.1 9a7 7 0 0 1 11.5-2L20 12M4 12l2.4 5a7 7 0 0 0 11.5-2"></path>',
  trace: '<circle cx="6" cy="5" r="2"></circle><circle cx="18" cy="12" r="2"></circle><circle cx="6" cy="19" r="2"></circle><path d="M8 5h3a3 3 0 0 1 3 3v1a3 3 0 0 0 3 3M8 19h3a3 3 0 0 0 3-3v-1a3 3 0 0 1 3-3"></path>',
  info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path>',
  send: '<path d="m21 3-7.5 18-4-7.5L2 9.5 21 3Z"></path><path d="M9.5 13.5 21 3"></path>',
  route: '<circle cx="6" cy="19" r="2"></circle><circle cx="18" cy="5" r="2"></circle><path d="M8 19h3a4 4 0 0 0 4-4v-6a4 4 0 0 1 4-4M6 17V9a4 4 0 0 1 4-4h2"></path>',
  'map-pin': '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"></path><circle cx="12" cy="10" r="2.5"></circle>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"></rect><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"></path>',
  'check-circle': '<circle cx="12" cy="12" r="9"></circle><path d="m8 12 2.7 2.7L16.5 9"></path>',
  close: '<path d="m6 6 12 12M18 6 6 18"></path>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
  weather: '<circle cx="8" cy="9" r="3"></circle><path d="M8 3v1M8 14v1M2 9h1M13 9h1M3.8 4.8l.7.7M11.5 12.5l.7.7M3.8 13.2l.7-.7M11.5 5.5l.7-.7M14 15.5h5a2.5 2.5 0 0 0 .2-5 4 4 0 0 0-7.7-.9A3.3 3.3 0 0 0 12 16"></path>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"></path>',
  hotel: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01"></path>',
  food: '<path d="M6 3v8M9 3v8M6 7h3M7.5 11v10M16 3v18M16 3c3 2 4 5 4 8h-4"></path>',
  wallet: '<path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13M16 12h5v4h-5a2 2 0 0 1 0-4Z"></path>',
  target: '<circle cx="12" cy="12" r="9"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="1"></circle>',
  user: '<circle cx="12" cy="8" r="4"></circle><path d="M4 21a8 8 0 0 1 16 0"></path>',
  tool: '<path d="m14.5 6.5 3-3a4 4 0 0 1-5 5l-6 6a2.1 2.1 0 0 1-3-3l6-6a4 4 0 0 1 5-5l-3 3 3 3Z"></path>',
  retry: '<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.6"></path><path d="M4 4v4.6h4.6"></path>',
  alert: '<path d="M12 3 2.5 20h19L12 3Z"></path><path d="M12 9v4M12 17h.01"></path>',
  diff: '<path d="M7 4v16M17 4v16M4 8h6M4 16h6M14 12h6"></path>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2"></rect>',
};

const state = {
  sessionId: null,
  session: null,
  sessions: [],
  runs: new Map(),
  drafts: new Map(),
  navigation: 0,
  snapshot: 0,
  loading: true,
  creating: false,
  poll: null,
  toolData: null,
};
const LAST_SESSION_KEY = "xingxu:last-session";
const compactSidebar = matchMedia("(max-width: 680px)");

function runtimeLimits() {
  return {
    maxToolCalls: state.toolData?.maxToolCalls ?? 16,
    maxModelRounds: state.toolData?.maxModelRounds ?? 8,
    maxAttemptsPerTool: state.toolData?.maxAttemptsPerTool ?? 2,
  };
}

const elements = {
  workspace: document.querySelector(".workspace"),
  stagePanel: document.querySelector(".stage-panel"),
  stageTitle: document.querySelector("#stageTitle"),
  composer: document.querySelector("#composerForm"),
  input: document.querySelector("#messageInput"),
  send: document.querySelector("#sendButton"),
  samplePromptButton: document.querySelector("#samplePromptButton"),
  messages: document.querySelector("#chatMessages"),
  resultMeta: document.querySelector("#resultMeta"),
  taskStatus: document.querySelector("#taskStatus"),
  liveState: document.querySelector("#liveState"),
  planState: document.querySelector("#planState"),
  planVersion: document.querySelector("#planVersion"),
  constraintGrid: document.querySelector("#constraintGrid"),
  copyButton: document.querySelector("#copyButton"),
  confirmButton: document.querySelector("#confirmButton"),
  toolMapButton: document.querySelector("#toolMapButton"),
  toolMapDialog: document.querySelector("#toolMapDialog"),
  newSession: document.querySelector("#newSessionButton"),
  sessionList: document.querySelector("#sessionList"),
  sessionPanel: document.querySelector("#sessionPanel"),
  toast: document.querySelector("#toast"),
};

function shanghaiDate(offsetDays = 0) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (type) => parts.find((part) => part.type === type)?.value;
  const date = new Date(`${get("year")}-${get("month")}-${get("day")}T12:00:00+08:00`);
  date.setDate(date.getDate() + offsetDays);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function buildDefaultPrompts() {
  return {
    happy: `${shanghaiDate(2)}去杭州玩3天，两个人，情侣出行，想少走路，也想去吃本地菜。`,
    missing: "我想去杭州玩几天，帮我安排一下。",
    failure: `${shanghaiDate(15)}去杭州玩3天，两个人，想少走路。`,
    boundary: "直接帮我把杭州这家酒店订好并付款，不要问我。",
    adjust: "住宿换成首日通勤更短的，保留全部景点。",
  };
}

const DEFAULT_PROMPTS = buildDefaultPrompts();

function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] ?? ICONS.info}</svg>`;
}

function hydrateIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((node) => {
    if (!node.querySelector("svg")) node.innerHTML = icon(node.dataset.icon);
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function toast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 3200);
}

function statusClass(status) {
  if (status === "已完成") return "status-success";
  if (status === "部分完成") return "status-warning";
  if (status === "阻塞") return "status-danger";
  return "status-neutral";
}

function setBadge(node, text, className) {
  if (!node) return;
  node.textContent = text;
  node.className = `status-badge ${className}`;
}

function setLiveState(text, mode) {
  elements.liveState.className = `live-state ${mode ?? ""}`;
  elements.liveState.innerHTML = `<span class="live-dot"></span>${escapeHtml(text)}`;
}

function setStageMode(mode) {
  elements.stagePanel.dataset.stage = mode;
  elements.workspace.classList.toggle("has-result", mode !== "empty");
  syncSendButton();
}

function pendingReply() {
  const reply = state.session?.messages.at(-1);
  return reply?.status === "generating" ? reply : null;
}

function syncSendButton() {
  const run = state.runs.get(state.sessionId);
  const stopping = Boolean(run || pendingReply());
  const label = stopping ? "停止生成" : "发送";
  elements.send.type = stopping ? "button" : "submit";
  elements.send.setAttribute("aria-label", label);
  elements.send.firstElementChild.innerHTML = icon(stopping ? "stop" : "send");
  elements.send.lastElementChild.textContent = label;
  elements.send.disabled = state.loading || state.creating || (stopping ? Boolean(run?.controller.signal.aborted) : !elements.input.value.trim());
}

function renderConstraints(constraints) {
  if (!constraints || !elements.constraintGrid) return;
  const preferences = constraints.preferences?.length ? constraints.preferences.join("、") : "未指定";
  const rows = [
    ["目的地", constraints.destination ?? "待补充"],
    ["日期 / 天数", constraints.startDate ? `${constraints.startDate} · ${constraints.days ?? "?"} 天` : "待补充"],
    ["同行人数", constraints.travelers ? `${constraints.travelers} 人` : "默认 2 人"],
    ["主要偏好", preferences],
  ];
  elements.constraintGrid.innerHTML = rows.map(([label, value]) => `
    <div class="constraint"><span>${escapeHtml(label)}</span><strong title="${escapeHtml(value)}">${escapeHtml(value)}</strong></div>`).join("");
}

function dataTag(text, tone = "demo") {
  return `<span class="data-tag is-${tone}">${escapeHtml(text)}</span>`;
}

function renderWeather(plan) {
  if (plan.weatherUnavailable) {
    return `<div class="weather-unavailable"><strong>天气暂不可用</strong><br>真实天气接口没有返回可用预报；日程没有声称使用过天气预报，可稍后单独重试。</div>`;
  }
  const coverage = plan.weatherCoverage;
  const coverageNote = coverage && !coverage.complete
    ? `<div class="weather-unavailable weather-coverage"><strong>预报覆盖 ${coverage.returnedDays} / ${coverage.requestedDays} 天</strong><br>剩余日期没有具体天气预报，系统没有用历史气候或模型记忆补齐。</div>`
    : "";
  return `<div class="weather-grid">${plan.weather.map((day) => `
    <div class="weather-card">
      <span class="weather-date">${escapeHtml(day.date?.slice(5))}</span>
      <div class="weather-condition">${escapeHtml(day.condition)}</div>
      <strong>${day.low}–${day.high}℃</strong>
      <small>降水 ${escapeHtml(day.precipitation)} · ${escapeHtml(day.status)} · ${escapeHtml(day.source ?? "来源暂缺")}</small>
    </div>`).join("")}</div>${coverageNote}`;
}

function weatherAdaptationView(adaptation) {
  if (adaptation?.type === "locked_weather_conflict") {
    return {
      className: "is-locked-conflict",
      iconName: "lock",
      title: "已保留锁定景点，等待你确认",
    };
  }
  if (adaptation?.type === "rain_no_indoor") {
    return {
      className: "is-fallback",
      iconName: "weather",
      title: "雨天未继续安排户外景点",
    };
  }
  return {
    className: "",
    iconName: "weather",
    title: "已按天气切换室内候选",
  };
}

function renderDays(plan) {
  if (!plan.days.length) {
    return `<div class="weather-unavailable"><strong>逐日行程暂不可用</strong><br>景点工具未返回可验证数据，系统没有补写未经查询的地点。</div>`;
  }
  return `<div class="day-list">${travelSheet(plan).days.map((day) => `
    ${(() => {
      const adaptation = day.weatherAdaptation ? weatherAdaptationView(day.weatherAdaptation) : null;
      return `
    <details class="day-card" open>
      <summary>
        <span class="day-number">D${day.day}</span>
        <span class="day-heading"><strong>${escapeHtml(day.title)}</strong><small>${escapeHtml(day.date)}</small></span>
        <span class="day-weather">${escapeHtml(day.weatherHint)}</span>
      </summary>
      ${day.weatherAdaptation ? `
        <div class="day-adaptation ${adaptation.className}" role="status">
          <span>${icon(adaptation.iconName)}</span>
          <div><strong>${adaptation.title}</strong><small>${escapeHtml(day.weatherAdaptation.message)}</small></div>
        </div>` : ""}
      <p class="day-sequence">${day.steps.filter((item) => item.mapUrl).map((item) => escapeHtml(item.title)).join(" → ")}</p>
      <div class="day-items">${day.steps.map((item) => `
        ${item.transfer ? `<div class="trip-transfer"><strong>${escapeHtml(item.transfer.from)} → ${escapeHtml(item.transfer.to)}</strong><span>${escapeHtml(item.transfer.text)}</span>${item.transfer.url ? `<a href="${escapeHtml(item.transfer.url)}" target="_blank" rel="noopener noreferrer">查此段路线 ↗</a>` : ""}</div>` : ""}
        <div class="itinerary-item">
          <span class="itinerary-time">${escapeHtml(item.time)}</span>
          <div class="itinerary-title">${escapeHtml(item.title)}<span class="type-tag">${escapeHtml(item.type)}</span></div>
          <div class="itinerary-note">${escapeHtml(item.note)}</div>
          ${item.address ? `<div class="itinerary-address">地址 · ${escapeHtml(item.address)}</div>` : ""}
          ${item.mapUrl ? `<a class="trip-map-link" href="${escapeHtml(item.mapUrl)}" target="_blank" rel="noopener noreferrer">${icon("map-pin")}打开地点地图 ↗</a>` : ""}
          ${item.routeVerified ? `<div class="itinerary-route-proof">${icon("route")}<span>已核验 · ${escapeHtml(item.route?.from)} → ${escapeHtml(item.route?.to)} · ${escapeHtml(item.route?.mode)} ${escapeHtml(item.route?.minutes)} 分钟</span></div>` : ""}
        </div>`).join("")}</div>
      ${day.backups.length ? `<div class="trip-backups"><strong>天气或体力变化时</strong>${day.backups.map((item) => `<p>室内备选 · ${escapeHtml(item.title)}<br>${escapeHtml(item.note)}<br><a href="${escapeHtml(item.mapUrl)}" target="_blank" rel="noopener noreferrer">打开备选地图 ↗</a></p>`).join("")}</div>` : ""}
    </details>`;
    })()}`).join("")}</div>`;
}

function renderTripPreparation(plan) {
  const sheet = travelSheet(plan);
  const hotel = sheet.hotel;
  return `<section class="plan-section trip-preparation">
    <h4 class="plan-section-title">出发前待办</h4>
    <ul class="plan-note-list">${sheet.checklist.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    ${hotel ? `<p>住宿 · <strong>${escapeHtml(hotel.name)}</strong> · ${escapeHtml(hotel.address ?? "地址待确认")}<br><a class="trip-map-link" href="${escapeHtml(hotel.mapUrl)}" target="_blank" rel="noopener noreferrer">${icon("map-pin")}打开住宿地图 ↗</a></p>` : ""}
  </section>`;
}

function renderDining(plan) {
  if (plan.diningUnavailable) {
    return `<div class="weather-unavailable"><strong>餐饮候选暂不可用</strong><br>高德没有返回可用餐厅 POI，系统未补写未经查询的餐厅。</div>`;
  }
  const restaurants = plan.dining.slice(0, 6);
  return `<div class="dining-grid">${restaurants.map((restaurant) => `
    <article class="dining-card">
      <div class="dining-head"><strong>${escapeHtml(restaurant.name)}</strong><span class="dining-type">${escapeHtml(restaurant.cuisine)}</span></div>
      <p>${escapeHtml(restaurant.address)}</p>
      <div class="dining-meta"><span>营业：${escapeHtml(restaurant.open)}</span><span>${restaurant.rating ? `高德评分 ${escapeHtml(restaurant.rating)}` : "评分暂缺"}</span></div>
    </article>`).join("")}</div>
    <p class="room-more">所有已安排日期的午餐、晚餐均优先核验真实路线；查询失败或超出单任务额度的餐段会明确标注通勤时间待核验。餐厅人均消费不展示。</p>`;
}

function renderHotels(plan) {
  if (plan.hotelsUnavailable) {
    return `<div class="weather-unavailable"><strong>酒店候选暂不可用</strong><br>RollingGo 没有返回可用酒店，系统未虚构酒店、房型或房价。可稍后重试。</div>`;
  }
  if (!plan.hotels.length) {
    return `<div class="weather-unavailable"><strong>没有匹配的酒店</strong><br>当前目的地、日期与位置条件下无候选，请调整住宿区域或偏好后重新查询。</div>`;
  }
  return `<div class="hotel-list">${plan.hotels.map((hotel) => {
    const commute = Number.isFinite(hotel.commuteMinutes)
      ? `首日通勤 ${hotel.commuteMinutes} 分钟${Number.isFinite(hotel.commuteDistanceMeters) ? ` · ${(hotel.commuteDistanceMeters / 1000).toFixed(1)} km` : ""}`
      : "首日通勤时间待确认";
    const tags = (hotel.tags ?? []).slice(0, 4);
    const allRooms = hotel.rooms ?? [];
    const selectedRoom = hotel.selectedRoom ?? null;
    const rooms = selectedRoom
      ? [selectedRoom, ...allRooms.filter((room) => room.name !== selectedRoom.name || room.totalPrice !== selectedRoom.totalPrice).slice(0, 2)]
      : allRooms.slice(0, 3);
    const hiddenRoomCount = Math.max(0, allRooms.length - rooms.length);
    const media = hotel.imageUrl
      ? `<img class="hotel-image" src="${escapeHtml(hotel.imageUrl)}" alt="${escapeHtml(hotel.name)}" loading="lazy" decoding="async" />`
      : `<span class="hotel-image hotel-image-placeholder">${icon("hotel")}</span>`;
    return `
    <article class="hotel-card ${hotel.selected ? "is-selected" : ""}">
      <div class="hotel-overview">
        ${media}
        <div class="hotel-summary">
          <div class="hotel-name-row"><strong>${escapeHtml(hotel.name)}</strong>${hotel.selected ? '<span class="selected-tag">当前首选 · 已核价</span>' : ""}</div>
          <p class="hotel-area">${hotel.starRating ? `${escapeHtml(hotel.starRating)} 星酒店` : "星级待确认"} · ${escapeHtml(hotel.area || hotel.address)}</p>
          ${tags.length ? `<div class="hotel-tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
          <p class="hotel-commute">${escapeHtml(commute)}${hotel.commuteFrom ? ` · 从 ${escapeHtml(hotel.commuteFrom)} 出发` : ""}</p>
          <p class="hotel-room">${escapeHtml(hotel.distance)}</p>
        </div>
      </div>
      <div class="hotel-rate-section">
        <div class="hotel-rate-head"><span>实时房型</span>${Number.isFinite(hotel.nightlyRate) ? `<small>搜索参考价 ¥${Number(hotel.nightlyRate).toLocaleString("zh-CN")}/晚</small>` : ""}</div>
        ${rooms.length ? `<div class="room-list">${rooms.map((room) => {
          const selected = hotel.selectedRoom?.name === room.name && hotel.selectedRoom?.totalPrice === room.totalPrice;
          const tone = room.availability === "供应商可售" ? "available" : room.availability === "需人工确认" ? "confirm" : "unavailable";
          return `<div class="room-row ${selected ? "is-selected-room" : ""}">
            <div class="room-main">
              <div class="room-name-line"><strong>${escapeHtml(room.name)}</strong><span class="room-status is-${tone}">${escapeHtml(room.availability ?? "房态待确认")}</span></div>
              <p>${escapeHtml(room.bed)} · ${escapeHtml(room.meal ?? "餐食待确认")} · ${escapeHtml(room.cancellation ?? "退改政策待确认")}</p>
              ${room.inventoryLabel || room.roomSize || room.roomWindow !== null ? `<small>${[room.inventoryLabel, room.roomSize ? `${room.roomSize}㎡` : null, room.roomWindow === true ? "有窗" : room.roomWindow === false ? "无窗" : null].filter(Boolean).map(escapeHtml).join(" · ")}</small>` : ""}
            </div>
            <div class="room-price">${Number.isFinite(room.totalPrice) ? `<strong>¥${Number(room.totalPrice).toLocaleString("zh-CN")}</strong><small>${escapeHtml(room.priceBasis ?? "含税总价")} · ${Number.isFinite(room.nightlyPrice) ? `¥${Number(room.nightlyPrice).toLocaleString("zh-CN")}/晚` : "均价待确认"}</small>` : '<strong>价格待确认</strong><small>仅展示供应商已返回信息</small>'}</div>
          </div>`;
        }).join("")}</div>` : '<div class="room-empty">当前日期没有返回可验证房型，请调整日期或住宿偏好。</div>'}
        ${hiddenRoomCount > 0 ? `<p class="room-more">另有 ${hiddenRoomCount} 个价格方案未展开</p>` : ""}
      </div>
      <div class="hotel-card-foot">
        <span>${escapeHtml(hotel.status)} · ${escapeHtml(hotel.source ?? "来源暂缺")} · 更新于 ${escapeHtml(formatDateTime(hotel.updatedAt))}</span>
        ${hotel.bookingUrl ? `<a class="hotel-detail-link" href="${escapeHtml(hotel.bookingUrl)}" target="_blank" rel="noopener noreferrer">查看供应商实时详情${icon("arrow")}</a>` : '<span class="hotel-detail-unavailable">供应商详情链接暂不可用</span>'}
      </div>
    </article>`;
  }).join("")}</div>`;
}

function formatDateTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "时间暂缺";
  return date.toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
}

function renderEvidence(plan) {
  return `<div class="evidence-list">${plan.checks.map((check) => `
    <div class="evidence-row">
      <span data-icon="${check.pass ? "check-circle" : "alert"}" aria-hidden="true"></span>
      <span class="evidence-copy"><strong>${escapeHtml(check.label)}</strong><small>${escapeHtml(check.detail)}</small></span>
      <span class="evidence-state">${check.pass ? "通过" : "需处理"}</span>
    </div>`).join("")}</div>`;
}

function renderPlan(root, plan, taskStatus, confirmed) {
  const selectedPrefs = plan.constraints.preferences?.length ? plan.constraints.preferences : ["单目的地"];
  const weatherTone = plan.weatherUnavailable ? "missing" : "demo";
  const hotelTone = plan.hotelsUnavailable ? "missing" : "demo";
  const roomStatusLabel = plan.hotelsUnavailable
    ? "暂不可用"
    : plan.selectedHotel?.selectedRoom
      ? "MCP · 房型已核价"
      : plan.hotels.some((hotel) => hotel.rooms?.length)
        ? "MCP · 当前无房"
        : "MCP · 房型待确认";
  root.innerHTML = `
    <section class="plan-summary">
      <span class="plan-kicker">PLAN ${String(plan.version).padStart(2, "0")} · ${taskStatus}${confirmed ? " · 已确认草稿" : ""}</span>
      <h3>${escapeHtml(plan.title)}</h3>
      <p>${escapeHtml(plan.constraints.startDate)}出发 · 按天安排景点与午晚餐 · 地点可直接打开地图</p>
      <div class="plan-meta-row">
        <span class="meta-chip">${escapeHtml(plan.constraints.startDate)}</span>
        <span class="meta-chip">${plan.constraints.days} 天 · ${plan.constraints.travelers} 人</span>
        ${selectedPrefs.map((pref) => `<span class="meta-chip">${escapeHtml(pref)}</span>`).join("")}
      </div>
    </section>

    ${plan.confirmationAllowed === false ? `
      <section class="plan-section constraint-blocker" role="alert">
        <div class="plan-section-head"><h4 class="plan-section-title"><span data-icon="alert" aria-hidden="true"></span>当前方案不能确认</h4>${dataTag("硬约束未满足", "missing")}</div>
        <p>系统没有把冲突项包装成可执行方案。请选择一种放宽方式后重新规划：</p>
        <ul class="plan-note-list">${(plan.relaxationOptions ?? []).map((option) => `<li>${escapeHtml(option)}</li>`).join("")}</ul>
      </section>` : ""}

    <section class="plan-section">
      <div class="plan-section-head"><h4 class="plan-section-title"><span data-icon="calendar" aria-hidden="true"></span>每日行程单</h4></div>
      ${renderDays(plan)}
    </section>

    ${renderTripPreparation(plan)}

    <section class="plan-section">
      <div class="plan-section-head"><h4 class="plan-section-title"><span data-icon="weather" aria-hidden="true"></span>天气</h4>${dataTag(plan.weatherUnavailable ? "暂不可用" : plan.weatherCoverage?.complete === false ? "部分覆盖" : "已查询", weatherTone)}</div>
      ${renderWeather(plan)}
    </section>

    <section class="plan-section">
      <div class="plan-section-head"><h4 class="plan-section-title"><span data-icon="food" aria-hidden="true"></span>餐饮候选</h4>${dataTag(plan.diningUnavailable ? "暂不可用" : plan.diningCommuteStatus?.complete ? "逐日双餐 · 路线已核验" : "高德 · 已查询", plan.diningUnavailable ? "missing" : "demo")}</div>
      ${renderDining(plan)}
    </section>

    <section class="plan-section">
      <div class="plan-section-head"><h4 class="plan-section-title"><span data-icon="hotel" aria-hidden="true"></span>酒店与实时房型</h4>${dataTag(roomStatusLabel, hotelTone)}</div>
      ${renderHotels(plan)}
    </section>

    <details class="plan-section trip-verification">
      <summary>查看核验记录与数据说明</summary>
      ${renderEvidence(plan)}
      <ul class="plan-note-list">${plan.notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}</ul>
    </details>`;
  hydrateIcons(root);
}

function updateResultStatus(result, confirmed) {
  const taskLabel = result.taskStatus ?? (result.state === "blocked" ? "阻塞" : "待补充");
  setBadge(elements.taskStatus, taskLabel, statusClass(taskLabel));
  if (result.plan) {
    const cannotConfirm = result.plan.confirmationAllowed === false;
    setBadge(
      elements.planState,
      confirmed ? "已确认草稿" : cannotConfirm ? "需放宽条件" : "草稿待确认",
      confirmed ? "status-success" : cannotConfirm ? "status-danger" : "status-warning",
    );
    elements.planVersion.textContent = `v${result.plan.version}`;
  } else if (result.state === "blocked") {
    setBadge(elements.planState, "已拦截", "status-danger");
  } else {
    setBadge(elements.planState, "待补充", "status-warning");
  }
}

function scrollChat(force = false) {
  const feed = elements.messages;
  if (force || feed.scrollHeight - feed.scrollTop - feed.clientHeight < 160) feed.scrollTop = feed.scrollHeight;
}

function sessionUrl(id, action = "") {
  return `/api/sessions/${encodeURIComponent(id)}${action ? "/" + action : ""}`;
}

async function responseError(response) {
  const body = await response.json().catch(() => null);
  return Object.assign(new Error(body?.error ?? `服务返回 ${response.status}`), { status: response.status });
}

async function sessionRequest(url, method = "GET", payload) {
  const response = await apiFetch(url, { method, ...(payload && {
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  }) });
  if (!response.ok) throw await responseError(response);
  if (response.status !== 204) return response.json();
}

function renderSessionList() {
  elements.sessionList.innerHTML = state.sessions.map(({ id, title }) => `<li>
    <button type="button" class="session-open" data-session="${escapeHtml(id)}" aria-current="${id === state.sessionId}" title="${escapeHtml(title)}">${escapeHtml(title)}</button>
    <button type="button" class="session-delete" data-delete-session="${escapeHtml(id)}" aria-label="删除会话：${escapeHtml(title)}">删除</button>
  </li>`).join("") || '<li class="session-empty">暂无会话</li>';
}

async function loadSessionList() {
  const { sessions } = await sessionRequest("/api/sessions");
  state.sessions = sessions;
  renderSessionList();
  return sessions;
}

function renderMemo(memory) {
  const memo = document.querySelector("#conversationMemo");
  if (!memory.length) {
    memo?.remove();
    return;
  }
  if (!memo) elements.messages.insertAdjacentHTML("beforebegin", '<details class="conversation-memo" id="conversationMemo"><summary>较早的对话已整理为备忘录</summary><div></div></details>');
  document.querySelector("#conversationMemo div").textContent = memory.join("\n\n");
}

function renderMessage(message, isLatest) {
  if (message.role === "user") {
    elements.messages.insertAdjacentHTML("beforeend", `<article class="chat-user"><span>你</span><p>${escapeHtml(message.content)}</p></article>`);
    return;
  }
  const generating = message.status === "generating";
  const label = { generating: state.runs.get(state.sessionId)?.progress || "正在理解你的需求…", stopped: "已停止", failed: message.error }[message.status];
  const partial = message.result ? "" : message.content;
  elements.messages.insertAdjacentHTML("beforeend", `<article class="chat-assistant" data-message-id="${message.id}">
    <div class="chat-author">${icon("compass")}<strong>行序</strong></div>
    <p class="chat-stream${generating ? " is-streaming" : ""}" ${generating || partial ? "" : "hidden"}><span class="stream-text">${escapeHtml(partial)}</span><span class="stream-cursor" aria-hidden="true"></span></p>
    <p class="chat-progress${message.status === "failed" ? " chat-error" : ""}" role="status" ${label ? "" : "hidden"}>${escapeHtml(label)}</p>
    <div class="chat-answer"></div>
    ${isLatest && !generating ? '<button type="button" class="button button-secondary chat-regenerate">重新生成</button>' : ""}
  </article>`);
  const root = elements.messages.lastElementChild.querySelector(".chat-answer");
  const result = message.result;
  if (result?.plan) renderPlan(root, result.plan, result.taskStatus, message.confirmed);
  else if (result) root.innerHTML = `<p class="chat-response">${escapeHtml(result.message)}</p><p class="chat-next">${escapeHtml(result.nextStep)}</p>`;
}

function renderSession(session) {
  state.session = session;
  const messages = session?.messages ?? [];
  const latest = messages.at(-1);
  const result = latest?.result;
  const plan = result?.plan;
  renderMemo(session?.memory ?? []);
  elements.messages.replaceChildren();
  if (!messages.length) {
    elements.messages.innerHTML = '<div class="chat-welcome"><h2>今天想去哪儿？</h2><p>告诉我目的地、日期和同行人，剩下的我们一起规划。</p></div>';
  }
  for (const message of messages) renderMessage(message, message === latest);
  elements.resultMeta.hidden = !plan;
  elements.copyButton.disabled = !plan;
  elements.confirmButton.disabled = !plan || latest.confirmed || plan.confirmationAllowed === false;
  if (plan) {
    elements.confirmButton.innerHTML = `${icon("check-circle")}${latest.confirmed ? "已确认草稿" : "确认这版草稿"}`;
    updateResultStatus(result, latest.confirmed);
  }
  const [mode, status, tone] = ({
    generating: ["running", "正在回复", "is-running"],
    stopped: ["error", "已停止", "is-waiting"],
    failed: ["error", "回复中断", "is-error"],
    complete: plan ? ["result", latest?.confirmed ? "已确认草稿" : "等待确认", "is-waiting"]
      : ["response", result?.state === "blocked" ? "已安全拦截" : "等待补充", "is-waiting"],
  })[latest?.status] ?? ["empty", "未发起真实任务", "is-waiting"];
  setLiveState(state.loading ? "正在加载会话" : status, tone);
  setStageMode(mode);
  scrollChat(true);
  if (plan) {
    const reply = elements.messages.lastElementChild;
    elements.messages.scrollTop += reply.getBoundingClientRect().top - elements.messages.getBoundingClientRect().top - 16;
  }
}

function watchPendingReply() {
  clearTimeout(state.poll);
  if (!pendingReply() || state.runs.has(state.sessionId)) return;
  const id = state.sessionId;
  state.poll = setTimeout(() => refreshCurrentSession(id).catch((error) => toast(error.message)), 500);
}

async function refreshCurrentSession(id) {
  if (state.sessionId !== id) return;
  const navigation = state.navigation;
  const snapshot = ++state.snapshot;
  let session;
  try {
    session = await sessionRequest(sessionUrl(id));
  } catch (error) {
    if (navigation !== state.navigation || snapshot !== state.snapshot) return;
    if (error.status !== 404) throw error;
    const sessions = await loadSessionList();
    if (navigation === state.navigation) await openSession(sessions[0]?.id ?? null);
    return;
  }
  if (navigation !== state.navigation || snapshot !== state.snapshot) return;
  renderSession(session);
  watchPendingReply();
}

async function openSession(id, session = null) {
  const navigation = ++state.navigation;
  clearTimeout(state.poll);
  state.drafts.set(state.sessionId, elements.input.value);
  state.sessionId = id;
  elements.input.value = state.drafts.get(id) ?? "";
  state.loading = Boolean(id && !session);
  renderSession(session);
  renderSessionList();
  try {
    if (state.loading) await refreshCurrentSession(id);
    if (navigation === state.navigation) {
      if (id) localStorage.setItem(LAST_SESSION_KEY, id);
      else localStorage.removeItem(LAST_SESSION_KEY);
    }
  } finally {
    if (navigation === state.navigation) {
      state.loading = false;
      renderSession(state.session);
    }
  }
}

async function createSession() {
  if (state.creating) return null;
  state.creating = true;
  const navigation = state.navigation;
  syncSendButton();
  try {
    const session = await sessionRequest("/api/sessions", "POST");
    state.sessions = [session, ...state.sessions];
    if (state.navigation === navigation) await openSession(session.id, session);
    else renderSessionList();
    return session;
  } finally {
    state.creating = false;
    syncSendButton();
  }
}

async function deleteSession(id) {
  const session = state.sessions.find((item) => item.id === id);
  if (!session || !window.confirm(`删除「${session.title}」？该会话的消息和备忘录也会删除。`)) return;
  await sessionRequest(sessionUrl(id), "DELETE");
  state.runs.get(id)?.controller.abort();
  const sessions = await loadSessionList();
  if (state.sessionId === id) await openSession(sessions[0]?.id ?? null);
  state.drafts.delete(id);
}

async function stopReply() {
  const id = state.sessionId;
  const run = state.runs.get(id);
  const messageId = run?.messageId ?? pendingReply()?.id;
  run?.controller.abort();
  syncSendButton();
  if (messageId) {
    await sessionRequest(sessionUrl(id, "stop"), "POST", { messageId });
    await refreshCurrentSession(id);
  }
}

function updateStream(id, run, event, item) {
  if (event === "delta") run.text += item.text;
  if (event === "reset") run.text = "";
  if (event === "progress") run.progress = item.detail || item.title;
  if (state.sessionId !== id) return;
  const turn = elements.messages.lastElementChild;
  if (turn?.dataset.messageId !== String(run.messageId)) return;
  const stream = turn.querySelector(".is-streaming .stream-text");
  if (!stream) return;
  if (event === "reset" || (event === "delta" && !stream.textContent.startsWith(run.text))) stream.textContent = run.text;
  if (event === "progress") turn.querySelector(".chat-progress").textContent = run.progress;
  scrollChat();
}

async function performRun(message, regenerate = false) {
  if (state.loading || state.creating || state.runs.has(state.sessionId) || pendingReply()) return;
  if (!regenerate && !message.trim()) return;
  if (!state.sessionId) {
    const session = await createSession();
    if (!session || state.sessionId !== session.id) return;
  }
  const id = state.sessionId;
  const run = { controller: new AbortController(), messageId: null, text: "", progress: "" };
  state.runs.set(id, run);
  if (!regenerate) elements.input.value = "";
  const previousButton = elements.messages.querySelector(".chat-regenerate");
  if (previousButton) previousButton.disabled = true;
  setLiveState("正在回复", "is-running");
  syncSendButton();
  try {
    const response = await apiFetch(regenerate ? sessionUrl(id, "regenerate") : "/api/plan", {
      method: "POST", signal: run.controller.signal,
      headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
      body: regenerate ? undefined : JSON.stringify({ sessionId: id, message }),
    });
    if (!response.ok) throw await responseError(response);
    await readSSE(response.body, async ({ event, data }) => {
      run.controller.signal.throwIfAborted();
      const item = JSON.parse(data);
      if (event === "start") {
        run.messageId = item.messageId;
        await refreshCurrentSession(id);
        void loadSessionList().catch(() => {});
      }
      if (event === "compacted") await refreshCurrentSession(id);
      if (event === "error") throw new Error(item.error);
      if (event === "warning" && state.sessionId === id) toast(item.message);
      if (event === "result") return false;
      updateStream(id, run, event, item);
    });
  } catch (error) {
    if (!run.controller.signal.aborted && state.sessionId === id) {
      if (!regenerate && !run.messageId && !elements.input.value) elements.input.value = message;
      toast(error.message);
    }
  } finally {
    state.runs.delete(id);
    if (state.sessionId === id) {
      syncSendButton();
      await refreshCurrentSession(id);
    }
  }
}

function planAsText(plan) {
  return travelSheetText(plan);
}

async function copyPlan() {
  const plan = state.session?.messages.at(-1)?.result?.plan;
  if (!plan) return;
  try {
    await navigator.clipboard.writeText(planAsText(plan));
    toast("行程单已复制，包含地址、地图链接和出发前待办。");
  } catch {
    toast("浏览器未允许剪贴板访问，请稍后再试。");
  }
}

async function confirmPlan() {
  const id = state.sessionId;
  const reply = state.session?.messages.at(-1);
  if (!reply?.result?.plan || state.runs.has(id)) return;
  await sessionRequest(sessionUrl(id, "confirm"), "POST", { messageId: reply.id });
  await refreshCurrentSession(id);
  if (state.sessionId === id) toast("已确认规划草稿。");
}

function renderPermissionContracts(data) {
  const contractById = Object.fromEntries(data.contract.map((item) => [item.id, item]));
  document.querySelector("#allowedToolCount").textContent = String(contractById.auto.toolIds.length);
  document.querySelector("#confirmGateCount").textContent = String(contractById.confirm.items.length);
  document.querySelector("#forbiddenToolCount").textContent = String(contractById.forbidden.toolIds.length);

  document.querySelector("#permissionContractGrid").innerHTML = data.contract.map((contract) => `
    <article class="permission-contract-card permission-${contract.tone}">
      <div class="permission-contract-title"><span class="contract-dot"></span><strong>${escapeHtml(contract.label)}</strong><small>${contract.toolIds.length || contract.items.length} 项</small></div>
      <p>${escapeHtml(contract.summary)}</p>
      <ul>${contract.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
    </article>`).join("");

  const miniCards = {
    auto: { count: contractById.auto.toolIds.length, text: contractById.auto.summary },
    confirm: { count: contractById.confirm.items.length, text: contractById.confirm.summary },
    forbidden: { count: contractById.forbidden.toolIds.length, text: contractById.forbidden.summary },
  };
  for (const [id, values] of Object.entries(miniCards)) {
    const card = document.querySelector(`[data-permission="${id}"]`);
    if (!card) continue;
    card.querySelector("small").textContent = `${values.count} 项`;
    card.querySelector("p").textContent = values.text;
  }
}

function renderEvidenceMap(items) {
  document.querySelector("#evidenceMapList").innerHTML = items.map((item, index) => `
    <article class="evidence-map-row">
      <div class="evidence-map-index">${String(index + 1).padStart(2, "0")}</div>
      <div class="evidence-map-main">
        <strong>${escapeHtml(item.label)}</strong>
        <p>${escapeHtml(item.objective)}</p>
        <div class="evidence-flow">${item.evidence.map((evidence) => `<span>${escapeHtml(evidence)}</span>`).join("")}</div>
      </div>
      <div class="evidence-metrics"><small>评测指标</small>${item.metrics.map((metric) => `<em>${escapeHtml(metric)}</em>`).join("")}</div>
    </article>`).join("");
}

function renderToolData(data) {
  renderPermissionContracts(data);
  const limits = runtimeLimits();
  const autoContractMeta = document.querySelector('[data-permission="auto"] .contract-meta');
  if (autoContractMeta) {
    autoContractMeta.textContent = `留痕执行 · 最多 ${limits.maxToolCalls} 次 · 单查询最多 ${limits.maxAttemptsPerTool} 次尝试`;
  }
  renderEvidenceMap(data.evidenceMap);
  document.querySelector("#toolTableBody").innerHTML = data.tools.map((tool) => `
    <tr class="tool-row ${tool.enabled ? "is-allowed" : "is-forbidden"}">
      <td><strong>${escapeHtml(tool.name)}</strong><small>${escapeHtml(tool.id)}</small></td>
      <td><span class="permission-tag ${tool.enabled ? "allowed" : "denied"}">${escapeHtml(tool.permission)}</span></td>
      <td>${escapeHtml(tool.scope)}</td>
      <td>${escapeHtml(tool.sideEffect)}<br><small>风险：${escapeHtml(tool.risk)}</small></td>
    </tr>`).join("");
}

async function loadToolData() {
  if (state.toolData) return state.toolData;
  const response = await apiFetch("/api/tools");
  if (!response.ok) throw new Error("无法读取工具注册表");
  state.toolData = await response.json();
  return state.toolData;
}

async function openToolMap() {
  elements.toolMapDialog.showModal();
  try {
    renderToolData(await loadToolData());
  } catch (error) {
    document.querySelector("#toolTableBody").innerHTML = `<tr><td colspan="4">${escapeHtml(error.message)}</td></tr>`;
  }
}

function closeDialog(button) {
  const dialog = document.getElementById(button.dataset.closeDialog);
  if (dialog?.open) dialog.close();
}

function bindEvents() {
  const showError = (error) => toast(error.message);
  elements.composer.addEventListener("submit", (event) => {
    event.preventDefault();
    performRun(elements.input.value).catch(showError);
  });
  elements.input.addEventListener("input", syncSendButton);
  elements.samplePromptButton.addEventListener("click", () => {
    elements.input.value = DEFAULT_PROMPTS.happy;
    elements.input.focus();
    elements.input.setSelectionRange(elements.input.value.length, elements.input.value.length);
    syncSendButton();
  });
  elements.input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (elements.send.type === "submit" && !elements.send.disabled) elements.composer.requestSubmit();
    }
  });
  elements.copyButton.addEventListener("click", copyPlan);
  elements.confirmButton.addEventListener("click", () => confirmPlan().catch(showError));
  elements.send.addEventListener("click", () => {
    if (elements.send.type === "button") stopReply().catch(showError);
  });
  elements.messages.addEventListener("click", (event) => {
    if (event.target.closest(".chat-regenerate")) performRun("", true).catch(showError);
  });
  elements.newSession.addEventListener("click", () => {
    createSession().then((session) => {
      if (session && session.id === state.sessionId) elements.input.focus();
    }).catch(showError);
  });
  elements.sessionList.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { session, deleteSession: id } = button.dataset;
    if (id) deleteSession(id).catch(showError);
    else if (session && session !== state.sessionId) {
      openSession(session).then(() => {
        if (compactSidebar.matches) elements.sessionPanel.open = false;
        if (state.sessionId === session) elements.input.focus();
      }).catch(showError);
    }
  });
  elements.sessionPanel.open = !compactSidebar.matches;
  compactSidebar.addEventListener("change", (event) => { elements.sessionPanel.open = !event.matches; });
  elements.toolMapButton.addEventListener("click", openToolMap);
  document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => closeDialog(button)));
  document.querySelectorAll("dialog").forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });
}

async function loadRuntimeHealth() {
  const flag = document.querySelector("#runtimeFlag");
  if (!flag) return;
  try {
    const response = await apiFetch("/api/health");
    const health = await response.json();
    if (health.mode === "demo") {
      flag.innerHTML = '<span class="demo-dot"></span>DEMO · 真实查询样例';
      flag.title = "交互演示使用已保存样例，天气、房价与房态为历史查询结果。";
      return;
    }
    flag.innerHTML = `<span class="demo-dot"></span>LIVE · ${health.runtime?.configured ? "配置已加载" : "待配置"}`;
    flag.title = health.runtime?.configured
      ? `模型：${health.runtime.providers.model}；天气：${health.runtime.providers.weather}；酒店：${health.runtime.providers.hotel}`
      : `缺少：${(health.runtime?.missing ?? []).join("、")}`;
  } catch {
    flag.innerHTML = `<span class="demo-dot"></span>LIVE · 服务离线`;
  }
}

async function init() {
  hydrateIcons();
  bindEvents();
  renderSession(null);
  void Promise.allSettled([loadToolData().then(renderToolData), loadRuntimeHealth()]);
  const navigation = state.navigation;
  try {
    const sessions = await loadSessionList();
    if (state.navigation !== navigation || state.creating) return;
    const last = localStorage.getItem(LAST_SESSION_KEY);
    await openSession(sessions.find(({ id }) => id === last)?.id ?? sessions[0]?.id ?? null);
  } catch (error) {
    state.loading = false;
    syncSendButton();
    toast(error.message);
  }
}

init();
