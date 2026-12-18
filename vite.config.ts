import { defineConfig, loadEnv } from "vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  if (
    env.VITE_SUPABASE_PUBLISHABLE_KEY &&
    !/^sb_publishable_[\w-]+$/.test(env.VITE_SUPABASE_PUBLISHABLE_KEY)
  )
    throw Error("Use a publishable key only");
  return { base: "/Lernapp/", build: { target: "es2022" } };
});
