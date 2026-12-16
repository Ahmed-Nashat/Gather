import { GraphQLID, GraphQLInt, GraphQLNonNull } from "graphql";

export const listPostsArgs = {
  friendId: new GraphQLNonNull(GraphQLID),
  limit: {
    type: GraphQLInt,
  },
  page: {
    type: GraphQLInt,
  },
};
