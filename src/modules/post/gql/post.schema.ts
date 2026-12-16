import { z } from "zod";

export const listPostsSchema = () =>
  z.strictObject({
    page: z.coerce.number().min(1).optional(),
    limit: z.coerce.number().min(1).optional(),
  });
