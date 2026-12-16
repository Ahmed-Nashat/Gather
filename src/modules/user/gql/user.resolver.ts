import { Types } from "mongoose";
import {
  enums,
  userRepo,
  type UserRepo,
} from "../../../common/index.js";
import { GraphQLError } from "graphql";
import { GQLAuthorization } from "../../../common/middleware/authorization.js";
import type { HUser } from "../../../database/index.js";

export class UserResolver {
  private readonly userRepo: UserRepo;
  constructor() {
    this.userRepo = userRepo;
    this.getUserById.bind(this);
  }

  getUserById = async (
    _: unknown,
    { id }: { id: string },
    { user: thisUser }: { user: HUser },
  ) => {
    GQLAuthorization([enums.roleEnum.admin], thisUser as HUser);
    const user = await this.userRepo.findById({
      id: new Types.ObjectId(id),
    });
    if (!user) throw new GraphQLError("User not found");
    return {
      message: "User fetched",
      user,
    };
  };
}

export const userResolver = new UserResolver();
