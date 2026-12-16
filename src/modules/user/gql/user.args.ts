import {
  GraphQLID,
  GraphQLInputObjectType,
  GraphQLNonNull,
  GraphQLString,
} from "graphql";
import { GQLAccountPrivacyEnum } from "./user.types.js";

export const getUserByIdArgs = {
  id: {
    type: new GraphQLNonNull(GraphQLID),
  },
};

const updateUserProfileInput = new GraphQLInputObjectType({
  name: "UpdateUserProfileInput",
  fields: {
    accountPrivacy: { type: GQLAccountPrivacyEnum },
    image: { type: GraphQLString },
    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    password: { type: GraphQLString },
    cPassword: { type: GraphQLString },
    phoneNumber: { type: GraphQLString },
  },
});
export const updateUserProfileArgs = {
  input: {
    type: new GraphQLNonNull(updateUserProfileInput),
  },
};
