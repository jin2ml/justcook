import { HomePageView } from "@/features/home/home-page-view";
import { getHomePageViewModel } from "@/features/home/data";
import { submitFamilyOrderAction } from "@/features/cook/actions";

const noticeMap = {
  success: {
    tone: "success" as const,
    message: "点菜已提交，我这边会按这顿饭的清单来准备。"
  },
  order: {
    tone: "error" as const,
    message: "请先填写名字，并至少选一道菜再提交。"
  },
  session: {
    tone: "error" as const,
    message: "这顿饭已经不在开放点菜状态了，请刷新后再看。"
  },
  feedback: {
    tone: "error" as const,
    message: "当前还不能提交评价，请确认这顿饭和这道菜都已完成。"
  }
};

export default async function HomePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const model = await getHomePageViewModel();
  const params = await searchParams;
  const notice =
    params.success === "1"
      ? noticeMap.success
      : params.error && params.error in noticeMap
        ? noticeMap[params.error as keyof typeof noticeMap]
        : null;

  return <HomePageView model={model} orderAction={submitFamilyOrderAction} notice={notice} />;
}
