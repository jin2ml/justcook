export type MealDishState = {
  id: string;
  dishId: string;
  status: "PENDING" | "COOKING" | "DONE";
};

export type MealRequestState = {
  id: string;
  mealDishId: string;
  requesterName: string;
};

export type MealSessionState = {
  mealDishes: MealDishState[];
  mealRequests: MealRequestState[];
};

type DishLookup = Record<string, { id: string; name: string }>;

export function syncRequesterSelections(
  state: MealSessionState,
  requesterName: string,
  selectedDishIds: string[]
): MealSessionState {
  const requested = new Set(selectedDishIds);
  const nextMealDishes = [...state.mealDishes];
  const nextMealRequests = state.mealRequests.filter((request) => {
    const mealDish = state.mealDishes.find((item) => item.id === request.mealDishId);
    if (!mealDish) {
      return false;
    }

    if (request.requesterName !== requesterName) {
      return true;
    }

    return requested.has(mealDish.dishId);
  });

  for (const dishId of requested) {
    let mealDish = nextMealDishes.find((item) => item.dishId === dishId);

    if (!mealDish) {
      mealDish = {
        id: `meal-dish-${dishId}`,
        dishId,
        status: "PENDING"
      };
      nextMealDishes.push(mealDish);
    }

    const hasRequest = nextMealRequests.some(
      (request) => request.mealDishId === mealDish.id && request.requesterName === requesterName
    );

    if (!hasRequest) {
      nextMealRequests.push({
        id: `meal-request-${mealDish.id}-${requesterName}`,
        mealDishId: mealDish.id,
        requesterName
      });
    }
  }

  const activeMealDishIds = new Set(nextMealRequests.map((request) => request.mealDishId));

  return {
    mealDishes: nextMealDishes.filter(
      (mealDish) => activeMealDishIds.has(mealDish.id) || mealDish.status !== "PENDING"
    ),
    mealRequests: nextMealRequests
  };
}

export function createMealSummary(state: MealSessionState, dishes: DishLookup) {
  return state.mealDishes
    .map((mealDish) => ({
      dishId: mealDish.dishId,
      dishName: dishes[mealDish.dishId]?.name ?? mealDish.dishId,
      requesters: state.mealRequests
        .filter((request) => request.mealDishId === mealDish.id)
        .map((request) => request.requesterName),
      status: mealDish.status
    }))
    .sort((left, right) => left.dishName.localeCompare(right.dishName, "zh-Hans-CN"));
}

export function canSubmitFeedback(
  mealSessionStatus: "OPEN" | "CLOSED" | "COOKING" | "COMPLETED",
  mealDishStatus: "PENDING" | "COOKING" | "DONE"
) {
  return mealSessionStatus === "COMPLETED" && mealDishStatus === "DONE";
}
