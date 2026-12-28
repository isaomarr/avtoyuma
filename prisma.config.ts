import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma CLI-nin (db pull, migrate, generate) konfiqurasiyası. App bunu oxumur.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Bazanı doldurmaq — prisma db seed bu əmri işlədir. Data hələlik SQL-dədir.
    seed: "docker compose exec -T db psql -U avtoyuma -d avtoyuma -f /db/seed.sql",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
