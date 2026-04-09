import {
  canSubmitFeedback,
  createMealSummary,
  syncRequesterSelections,
  type MealSessionState
} from "@/features/meals/domain";

describe("syncRequesterSelections", () => {
  it("creates one shared meal dish when different people order the same dish", () => {
    const state: MealSessionState = {
      mealDishes: [],
      mealRequests: []
    };

    const firstPass = syncRequesterSelections(state, "妈妈", ["dish-a"]);
    const secondPass = syncRequesterSelections(firstPass, "爸爸", ["dish-a", "dish-b"]);

    expect(secondPass.mealDishes).toHaveLength(2);
    expect(secondPass.mealRequests).toHaveLength(3);

    const summary = createMealSummary(secondPass, {
      "dish-a": { id: "dish-a", name: "番茄炒蛋" },
      "dish-b": { id: "dish-b", name: "清炒油麦菜" }
    });

    expect(summary).toEqual([
      {
        dishId: "dish-a",
        dishName: "番茄炒蛋",
        requesters: ["妈妈", "爸爸"],
        status: "PENDING"
      },
      {
        dishId: "dish-b",
        dishName: "清炒油麦菜",
        requesters: ["爸爸"],
        status: "PENDING"
      }
    ]);
  });

  it("removes an orphan meal dish when the last requester deselects it", () => {
    const state: MealSessionState = {
      mealDishes: [],
      mealRequests: []
    };

    const firstPass = syncRequesterSelections(state, "妈妈", ["dish-a", "dish-b"]);
    const secondPass = syncRequesterSelections(firstPass, "爸爸", ["dish-a"]);
    const updated = syncRequesterSelections(secondPass, "妈妈", ["dish-a"]);

    expect(updated.mealDishes).toHaveLength(1);
    expect(updated.mealRequests).toHaveLength(2);

    const summary = createMealSummary(updated, {
      "dish-a": { id: "dish-a", name: "番茄炒蛋" }
    });

    expect(summary).toEqual([
      {
        dishId: "dish-a",
        dishName: "番茄炒蛋",
        requesters: ["妈妈", "爸爸"],
        status: "PENDING"
      }
    ]);
  });
});

describe("canSubmitFeedback", () => {
  it("returns true only when the meal session and the dish are both completed", () => {
    expect(canSubmitFeedback("COMPLETED", "DONE")).toBe(true);
    expect(canSubmitFeedback("COOKING", "DONE")).toBe(false);
    expect(canSubmitFeedback("COMPLETED", "COOKING")).toBe(false);
  });
});
