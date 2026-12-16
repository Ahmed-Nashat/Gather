import z from "zod";
import { generalFeilds } from "../../../common/index.js";
import type { languageEnum } from "../../../common/enum/language.enum.js";
import { accountPrivacyEnum } from "../../../common/enum/account.privacy.enum.js";

export const updateUserProfileSchema = (lang: languageEnum) =>
  z
    .strictObject({
      image: z.string().optional(),
      firstName: generalFeilds.firstName(lang).optional(),
      lastName: generalFeilds.lastName(lang).optional(),
      password: generalFeilds.password(lang).optional(),
      cPassword: generalFeilds.cPassword(lang).optional(),
      phoneNumber: generalFeilds.phoneNumber(lang),
      accountPrivacy: z.enum(accountPrivacyEnum).optional(),
    })
    .superRefine((data, ctx) => {
      if (data.password !== data.cPassword) {
        ctx.addIssue({
          code: "custom",
          path: ["cPassword"],
          message: "Password don't match",
        });
      }
      if (!Object.values(data).some((value) => value !== undefined)) {
        ctx.addIssue({
          code: "custom",
          message: "Provide at least one field to update",
        });
      }
    });
