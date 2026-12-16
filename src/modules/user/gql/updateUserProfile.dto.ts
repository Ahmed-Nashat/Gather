import type z from "zod";
import type { updateUserProfileSchema } from "./user.schema.js";

export type updateUserProfileDTO = z.infer<
  ReturnType<typeof updateUserProfileSchema>
>;
