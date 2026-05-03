import { auth, currentUser } from "@clerk/nextjs/server";

export async function getAuthContext() {
  return auth();
}

export async function getCurrentClerkUser() {
  return currentUser();
}
