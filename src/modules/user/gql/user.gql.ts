import { getUserByIdArgs, updateUserProfileArgs } from "./user.args.js";
import { type UserResolver, userResolver } from "./user.resolver.js";
import {
  getUserByIdResponse,
  updateUserProfileResponse,
} from "./user.types.js";

class UserGQLSchema {
  private readonly userResolver: UserResolver;
  constructor() {
    this.userResolver = userResolver;
  }

  userQuery() {
    return {
      getUserById: {
        type: getUserByIdResponse,
        args: getUserByIdArgs,
        resolve: this.userResolver.getUserById.bind(this.userResolver),
      },
    };
  }

  userMutation() {
    return {
      updatedUserProfile: {
        type: updateUserProfileResponse,
        args: updateUserProfileArgs,
        resolve: this.userResolver.updateUserProfile,
      },
    };
  }
}

export const userGQLSchema = new UserGQLSchema();
