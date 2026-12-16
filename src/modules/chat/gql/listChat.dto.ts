import { z } from "zod";
import type { listChatSchema } from "./chat.schema.js";

export type listChatDTO = z.infer<ReturnType<typeof listChatSchema>>;
