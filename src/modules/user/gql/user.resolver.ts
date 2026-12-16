import { Types } from "mongoose";
import {
  enums,
  GQLValidator,
  userRepo,
  type UserRepo,
} from "../../../common/index.js";
import { assertArgument, GraphQLError } from "graphql";
import { GQLAuthorization } from "../../../common/middleware/authorization.js";
import type { HUser } from "../../../database/index.js";
import { userService, type UserService } from "../user.service.js";
import type { updateUserProfileDTO } from "./updateUserProfile.dto.js";
import { updateUserProfileSchema } from "./user.schema.js";
import { graphQlGenderEnum } from "../../../gql/genderEnum.gql.js";

export class UserResolver {
  private readonly userRepo: UserRepo;

  private readonly userService: UserService;
  constructor() {
    this.userRepo = userRepo;
    this.userService = userService;
    this.getUserById.bind(this);
  }

  getUserById = async (
    _: unknown,
    { id }: { id: string },
    { user: thisUser }: { user: HUser },
  ) => {
    GQLAuthorization([enums.roleEnum.admin], thisUser as HUser);
    if (!Types.ObjectId.isValid(id)) {
      throw new GraphQLError("Invalid user ID", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }
    const user = await this.userRepo.findById({
      id: new Types.ObjectId(id),
    });
    if (!user) throw new GraphQLError("User not found");
    return {
      message: "User fetched",
      user,
    };
  };

  updateUserProfile = async (
    _: unknown,
    { input }: { input: updateUserProfileDTO },
    { user }: { user: HUser },
  ) => {
    const userData = GQLValidator<updateUserProfileDTO>(
      updateUserProfileSchema,
      input,
    );
    const updatedUser = await this.userService.update({
      user,
      userData,
    });
    if (!updatedUser) throw new GraphQLError("User not found");
    return {
      message: "User updated",
      user: updatedUser,
    };
  };
}

export const userResolver = new UserResolver();
