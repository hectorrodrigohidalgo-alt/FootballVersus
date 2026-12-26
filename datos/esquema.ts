import { integer, pgTable } from "drizzle-orm/pg-core";

export const ejemplo = pgTable("ejemplo", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
});
