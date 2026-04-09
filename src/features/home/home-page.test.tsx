import React from "react";
import { render, screen } from "@testing-library/react";

import { HomePageView, type HomePageViewModel } from "@/features/home/home-page-view";

describe("HomePageView", () => {
  it("shows the empty-state message when no meal session is open", () => {
    const model: HomePageViewModel = {
      activeSession: null,
      completedSessions: []
    };

    render(<HomePageView model={model} />);

    expect(screen.getByText("今日家庭菜单")).toBeInTheDocument();
    expect(screen.getByText("当前暂无可点餐次")).toBeInTheDocument();
    expect(screen.getByText("我会在下一顿饭开放点菜时，把可选菜品放到这里。")).toBeInTheDocument();
  });
});
