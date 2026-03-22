import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user?: DefaultSession["user"] & {
      id?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
  }
}

declare module "@mediapipe/tasks-vision";
declare module "/vendor/mediapipe/vision_bundle.mjs";
