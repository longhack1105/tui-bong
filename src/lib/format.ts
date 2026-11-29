const dateTimeFormatter = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  return dateTimeFormatter.format(date);
}

const numberFormatter = new Intl.NumberFormat("vi-VN");

/** null / undefined / NaN đều hiện "—" thay vì "NaN". */
function toFiniteNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function formatNumber(value: number | null | undefined, defaultValue = "—") {
  const number = toFiniteNumber(value);
  return (number === null || isNaN(number) || number === undefined) ? defaultValue : numberFormatter.format(number);
}

/** Đơn giá tính bằng đồng, hiển thị "12.500 ₫". */
export function formatPrice(value: number | null | undefined, defaultValue = "—") {
  const number = toFiniteNumber(value);
  return (number === null || isNaN(number) || number === undefined) ? defaultValue : numberFormatter.format(number) + " ₫";
}

export function relativeTime(value: Date | string | null | undefined) {
  if (!value) return "chưa đăng nhập";
  const date = typeof value === "string" ? new Date(value) : value;
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "vừa xong";
  if (minutes < 60) return minutes + " phút trước";
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + " giờ trước";
  const days = Math.floor(hours / 24);
  if (days < 30) return days + " ngày trước";
  return formatDateTime(date);
}
