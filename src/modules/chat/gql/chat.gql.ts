import { GraphQLID, GraphQLInt } from "graphql";

export const listPostsArgs = {
  friendId: GraphQLID,
  limit: {
    type: GraphQLInt,
  },
  page: {
    type: GraphQLInt,
  },
};
