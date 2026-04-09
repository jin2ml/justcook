"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MealDishStatus, MealSessionStatus, MealType } from "@prisma/client";
import { z } from "zod";

import { clearCookAuthCookie, setCookAuthCookie, verifyCookPasscode } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/format";
import { canSubmitFeedback } from "@/features/meals/domain";

const dishSchema = z.object({
  name: z.string().trim().min(2),
  summary: z.string().trim().min(6),
  defaultPortion: z.string().trim().min(2),
  ingredients: z.string().trim().min(4),
  prepSteps: z.string().trim().min(4),
  cookingSteps: z.string().trim().min(4),
  durationMinutes: z.coerce.number().int().min(1),
  notes: z.string().trim().optional()
});

export async function loginCookAction(formData: FormData) {
  const passcode = String(formData.get("passcode") ?? "");

  if (!verifyCookPasscode(passcode)) {
    redirect("/cook/login?error=1");
  }

  await setCookAuthCookie();
  redirect("/cook");
}

export async function logoutCookAction() {
  await clearCookAuthCookie();
  redirect("/");
}

export async function createMealSessionAction(formData: FormData) {
  const mealType = formData.get("mealType");
  const date = formData.get("date");

  if (mealType !== "LUNCH" && mealType !== "DINNER") {
    throw new Error("餐次类型无效");
  }

  if (typeof date !== "string" || !date) {
    throw new Error("日期不能为空");
  }

  await prisma.mealSession.create({
    data: {
      date: new Date(`${date}T18:00:00+08:00`),
      mealType: mealType as MealType
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
}

export async function createDishAction(formData: FormData) {
  const parsed = dishSchema.parse({
    name: formData.get("name"),
    summary: formData.get("summary"),
    defaultPortion: formData.get("defaultPortion"),
    ingredients: formData.get("ingredients"),
    prepSteps: formData.get("prepSteps"),
    cookingSteps: formData.get("cookingSteps"),
    durationMinutes: formData.get("durationMinutes"),
    notes: formData.get("notes")
  });

  await prisma.dish.create({
    data: {
      name: parsed.name,
      slug: slugify(parsed.name),
      summary: parsed.summary,
      defaultPortion: parsed.defaultPortion,
      recipe: {
        create: {
          ingredients: parsed.ingredients,
          prepSteps: parsed.prepSteps,
          cookingSteps: parsed.cookingSteps,
          durationMinutes: parsed.durationMinutes,
          notes: parsed.notes || null
        }
      }
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
}

export async function updateDishAction(formData: FormData) {
  const dishId = String(formData.get("dishId") ?? "");
  const parsed = dishSchema.parse({
    name: formData.get("name"),
    summary: formData.get("summary"),
    defaultPortion: formData.get("defaultPortion"),
    ingredients: formData.get("ingredients"),
    prepSteps: formData.get("prepSteps"),
    cookingSteps: formData.get("cookingSteps"),
    durationMinutes: formData.get("durationMinutes"),
    notes: formData.get("notes")
  });

  await prisma.dish.update({
    where: { id: dishId },
    data: {
      name: parsed.name,
      slug: slugify(parsed.name),
      summary: parsed.summary,
      defaultPortion: parsed.defaultPortion,
      recipe: {
        update: {
          ingredients: parsed.ingredients,
          prepSteps: parsed.prepSteps,
          cookingSteps: parsed.cookingSteps,
          durationMinutes: parsed.durationMinutes,
          notes: parsed.notes || null
        }
      }
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
  revalidatePath(`/cook/dishes/${dishId}`);
}

export async function updateDishAvailabilityAction(formData: FormData) {
  const dishId = String(formData.get("dishId") ?? "");
  const isAvailable = formData.get("isAvailable") === "true";

  await prisma.dish.update({
    where: { id: dishId },
    data: {
      isAvailable
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
}

export async function updateMealSessionStatusAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!Object.values(MealSessionStatus).includes(status as MealSessionStatus)) {
    throw new Error("餐次状态无效");
  }

  await prisma.mealSession.update({
    where: { id: sessionId },
    data: {
      status: status as MealSessionStatus
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
}

export async function updateMealDishStatusAction(formData: FormData) {
  const mealDishId = String(formData.get("mealDishId") ?? "");
  const status = String(formData.get("status") ?? "");

  if (!Object.values(MealDishStatus).includes(status as MealDishStatus)) {
    throw new Error("菜品状态无效");
  }

  await prisma.mealDish.update({
    where: { id: mealDishId },
    data: {
      status: status as MealDishStatus
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
}

export async function submitFamilyOrderAction(formData: FormData) {
  const sessionId = String(formData.get("sessionId") ?? "");
  const requesterName = String(formData.get("requesterName") ?? "").trim();
  const note = String(formData.get("note") ?? "").trim();
  const selectedDishIds = formData
    .getAll("dishIds")
    .map((value) => String(value))
    .filter(Boolean);

  if (!requesterName || selectedDishIds.length === 0) {
    redirect("/?error=order");
  }

  const session = await prisma.mealSession.findUnique({
    where: { id: sessionId },
    include: {
      mealDishes: {
        include: {
          requests: true
        }
      }
    }
  });

  if (!session || session.status !== "OPEN") {
    redirect("/?error=session");
  }

  await prisma.$transaction(async (tx) => {
    const existingMealDishes = await tx.mealDish.findMany({
      where: { mealSessionId: sessionId },
      include: { requests: true }
    });

    for (const dishId of selectedDishIds) {
      const mealDish = await tx.mealDish.upsert({
        where: {
          mealSessionId_dishId: {
            mealSessionId: sessionId,
            dishId
          }
        },
        update: {},
        create: {
          mealSessionId: sessionId,
          dishId
        }
      });

      await tx.mealRequest.upsert({
        where: {
          mealDishId_requesterName: {
            mealDishId: mealDish.id,
            requesterName
          }
        },
        update: {
          note: note || null
        },
        create: {
          mealDishId: mealDish.id,
          requesterName,
          note: note || null
        }
      });
    }

    for (const mealDish of existingMealDishes) {
      if (selectedDishIds.includes(mealDish.dishId)) {
        continue;
      }

      await tx.mealRequest.deleteMany({
        where: {
          mealDishId: mealDish.id,
          requesterName
        }
      });
    }

    const orphanedMealDishes = await tx.mealDish.findMany({
      where: {
        mealSessionId: sessionId,
        status: "PENDING",
        requests: {
          none: {}
        }
      }
    });

    if (orphanedMealDishes.length > 0) {
      await tx.mealDish.deleteMany({
        where: {
          id: {
            in: orphanedMealDishes.map((mealDish) => mealDish.id)
          }
        }
      });
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
  redirect("/?success=1");
}

export async function submitDishFeedbackAction(formData: FormData) {
  const mealDishId = String(formData.get("mealDishId") ?? "");
  const reviewerName = String(formData.get("reviewerName") ?? "").trim();
  const comment = String(formData.get("comment") ?? "").trim();
  const rating = Number(formData.get("rating") ?? 0);

  if (!reviewerName || !comment || rating < 1 || rating > 5) {
    redirect("/?error=feedback");
  }

  const mealDish = await prisma.mealDish.findUnique({
    where: { id: mealDishId },
    include: {
      mealSession: true,
      dish: true
    }
  });

  if (!mealDish || !canSubmitFeedback(mealDish.mealSession.status, mealDish.status)) {
    redirect("/?error=feedback");
  }

  await prisma.dishFeedback.upsert({
    where: {
      mealDishId_reviewerName: {
        mealDishId,
        reviewerName
      }
    },
    update: {
      rating,
      comment
    },
    create: {
      mealDishId,
      reviewerName,
      rating,
      comment
    }
  });

  const aggregated = await prisma.dishFeedback.aggregate({
    where: {
      mealDish: {
        dishId: mealDish.dishId
      }
    },
    _avg: {
      rating: true
    }
  });

  await prisma.dish.update({
    where: { id: mealDish.dishId },
    data: {
      averageRating: aggregated._avg.rating ?? null
    }
  });

  revalidatePath("/");
  revalidatePath("/cook");
  redirect(`/feedback/${mealDish.mealSessionId}?success=1`);
}
