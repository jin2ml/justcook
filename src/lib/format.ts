import { MealType, MealSessionStatus, MealDishStatus } from "@prisma/client";

export function formatMealType(value: MealType) {
  return value === "LUNCH" ? "午饭" : "晚饭";
}

export function formatMealStatus(value: MealSessionStatus) {
  const labels: Record<MealSessionStatus, string> = {
    OPEN: "开放点菜",
    CLOSED: "已截止",
    COOKING: "制作中",
    COMPLETED: "已完成"
  };

  return labels[value];
}

export function formatMealDishStatus(value: MealDishStatus) {
  const labels: Record<MealDishStatus, string> = {
    PENDING: "待准备",
    COOKING: "制作中",
    DONE: "已完成"
  };

  return labels[value];
}

export function formatSessionLabel(date: Date, mealType: MealType) {
  const dateText = new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    weekday: "short",
    timeZone: "Asia/Shanghai"
  }).format(date);

  return `${dateText} ${formatMealType(mealType)}`;
}

export function slugify(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-\u4e00-\u9fa5]/g, "")
    .replace(/-+/g, "-");
}
