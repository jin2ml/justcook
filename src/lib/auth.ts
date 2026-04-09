import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const AUTH_COOKIE = "justcook-admin";

export async function isCookAuthenticated() {
  const store = await cookies();
  return store.get(AUTH_COOKIE)?.value === "ok";
}

export async function requireCookAuth() {
  if (!(await isCookAuthenticated())) {
    redirect("/cook/login");
  }
}

export async function setCookAuthCookie() {
  const store = await cookies();
  store.set(AUTH_COOKIE, "ok", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30
  });
}

export async function clearCookAuthCookie() {
  const store = await cookies();
  store.delete(AUTH_COOKIE);
}

export function verifyCookPasscode(passcode: string) {
  return passcode === process.env.COOK_PASSCODE;
}
