import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./src/db/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://petarah:petarah_local_password@localhost:5432/petarah_dev",
  },
  strict: true,
  verbose: true,
});
