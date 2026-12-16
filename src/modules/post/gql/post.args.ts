import { GraphQLInt } from "graphql";

export const listPostsArgs = {
  limit: {
    type: GraphQLInt,
  },
  page: {
    type: GraphQLInt,
  },
};
