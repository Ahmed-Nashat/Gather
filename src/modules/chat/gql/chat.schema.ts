import { z } from "zod";
import { generalFeilds } from "../../../common/index.js";
import type { languageEnum } from "../../../common/enum/language.enum.js";

export const listChatSchema = (lang: languageEnum) =>
  z.strictObject({
    friendId: generalFeilds.id(lang),
    page: z.coerce.number().min(1).optional(),
    limit: z.coerce.number().min(1).optional(),
  });
