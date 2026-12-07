import { parentAttraction } from "./attraction-groups.js";

function coordinates(place) {
  const value = String(place?.location ?? "");
  if (!/^-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(value)) return null;
  const parts = value.split(",").map(Number);
  return parts.length === 2 && parts.every(Number.isFinite)
    && Math.abs(parts[0]) <= 180 && Math.abs(parts[1]) <= 90 ? parts : null;
}

function mapLink(place, city) {
  const point = coordinates(place);
  const url = new URL(point ? "https://uri.amap.com/marker" : "https://uri.amap.com/search");
  if (point) {
    url.searchParams.set("position", point.join(","));
    url.searchParams.set("name", place.name);
    url.searchParams.set("coordinate", "gaode");
  } else {
    url.searchParams.set("keyword", [city, place.name, place.address].filter(Boolean).join(" "));
  }
  return url.href;
}

function routeLink(from, to) {
  const origin = coordinates(from);
  const destination = coordinates(to);
  if (!origin || !destination) return null;
  const url = new URL("https://uri.amap.com/navigation");
  url.searchParams.set("from", [...origin, from.name].join(","));
  url.searchParams.set("to", [...destination, to.name].join(","));
  url.searchParams.set("coordinate", "gaode");
  url.searchParams.set("mode", "car");
  url.searchParams.set("callnative", "0");
  return url.href;
}

export function travelSheet(plan) {
  const city = plan.constraints?.destination;
  const places = [...(plan.attractions ?? []), ...(plan.dining ?? []), ...(plan.hotels ?? [])];
  const pending = new Set();
  const scheduled = (plan.days ?? []).flatMap((day) => day.items ?? [])
    .filter((item) => /景点/.test(item.type ?? "") || (plan.attractions ?? []).some((place) => place.name === item.title));
  const days = (plan.days ?? []).map((day) => {
    let previous = null;
    let missingRoutes = 0;
    const steps = [];
    const backups = [];
    for (const item of day.items ?? []) {
      if (item.time === "前往下一景点") continue;
      if (parentAttraction(item, scheduled)) continue;
      const place = places.find((candidate) => candidate.name === item.title);
      if (item.time === "室内备选") {
        backups.push({ ...item, mapUrl: mapLink(place ?? { name: item.title }, city) });
        continue;
      }
      let transfer = null;
      if (place && previous) {
        const routes = [
          ...(plan.routes ?? []),
          ...(plan.diningCommutes ?? []).filter((route) => route.day === day.day),
          ...(item.routeVerified && item.route ? [{ ...item.route, verified: true }] : []),
        ];
        const route = routes.find((candidate) => candidate.verified
          && candidate.from === previous.name && candidate.to === place.name
          && Number.isFinite(candidate.minutes) && candidate.minutes > 0);
        transfer = {
          from: previous.name, to: place.name,
          text: route ? `${route.mode}约 ${route.minutes} 分钟${Number.isFinite(route.distanceMeters) ? ` · ${(route.distanceMeters / 1000).toFixed(1)} km` : ""}` : "此段通勤待查，请打开地图确认",
          verified: Boolean(route),
          url: routeLink(previous, place),
        };
        if (!route) missingRoutes++;
      }
      if (place && !place.openVerified) pending.add(`确认「${place.name}」${day.date}的营业时间`);
      if (place && (plan.attractions ?? []).includes(place)) pending.add(`查看「${place.name}」官方预约、门票和入园要求`);
      const entrances = scheduled.filter((candidate) => parentAttraction(candidate, scheduled) === item).map((candidate) => candidate.title);
      steps.push({ ...item, note: [item.note, entrances.length ? "入口参考：" + entrances.join("、") + "（包含在本次游览内）" : null].filter(Boolean).join(" · "), transfer, address: place?.address, mapUrl: place ? mapLink(place, city) : null });
      if (place) previous = place;
    }
    if (missingRoutes) pending.add(`第 ${day.day} 天有 ${missingRoutes} 段相邻地点通勤待查，出发前在地图确认`);
    if (!(plan.weather ?? []).some((forecast) => forecast.date === day.date)) pending.add(`补查 ${day.date} 的天气和景区公告`);
    return { ...day, steps, backups, missingRoutes };
  });
  const hotel = plan.selectedHotel;
  if (hotel) pending.add(`确认「${hotel.name}」房型、入住退房时间和取消规则，并自行完成预订`);
  if (days.length) {
    pending.add("按到达和返程时间调整首尾两天，往返车次与机场／车站接驳需自行确认");
    pending.add("出发前复核天气、景区公告和营业时间；各时段按个人体力调整");
  }
  return { days, checklist: [...pending], hotel: hotel ? { ...hotel, mapUrl: mapLink(hotel, city) } : null };
}

export function travelSheetText(plan) {
  const sheet = travelSheet(plan);
  const constraints = plan.constraints ?? {};
  const lines = [
    `${constraints.destination ?? plan.title} · ${constraints.days ?? sheet.days.length} 日行程`,
    `${constraints.startDate ?? ""} · ${constraints.travelers ?? "待确认"} 人`,
    `偏好：${(constraints.preferences ?? []).join("、") || "未指定"}`,
    plan.confirmationAllowed === false ? "当前方案有待解决的条件：" + (plan.relaxationOptions ?? []).join("；") : "",
  ];
  for (const day of sheet.days) {
    lines.push("", `第 ${day.day} 天 ${day.date} · ${day.title}`, day.weatherHint ?? "");
    if (day.weatherAdaptation?.message) lines.push(day.weatherAdaptation.message);
    for (const step of day.steps) {
      if (step.transfer) lines.push(`  ${step.transfer.from} → ${step.transfer.to}：${step.transfer.text}`, ...(step.transfer.url ? [step.transfer.url] : []));
      lines.push(`${step.time} · ${step.title}`, step.note ?? "");
      if (step.address) lines.push("地址：" + step.address);
      if (step.mapUrl) lines.push("地图：" + step.mapUrl);
    }
    for (const backup of day.backups) lines.push(`室内备选 · ${backup.title}`, backup.note ?? "", "地图：" + backup.mapUrl);
  }
  if (sheet.hotel) {
    const hotel = sheet.hotel;
    const room = hotel.selectedRoom;
    lines.push("", "住宿", hotel.name, hotel.address ?? "", "地图：" + hotel.mapUrl);
    if (room) lines.push(room.name, Number.isFinite(room.totalPrice) ? `供应商报价 ¥${room.totalPrice}（${room.priceBasis ?? "价格口径请在预订页复核"}）` : "价格待确认", room.availability ?? "");
  }
  lines.push("", "出发前待办", ...sheet.checklist.map((item) => "□ " + item));
  return lines.filter((line) => line !== undefined).join("\n");
}
