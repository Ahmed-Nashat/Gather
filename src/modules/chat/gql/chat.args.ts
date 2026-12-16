import { GraphQLID, GraphQLInt, GraphQLNonNull } from "graphql";

export const listChatArgs = {
  friendId: {
    type: new GraphQLNonNull(GraphQLID),
  },
  limit: {
    type: GraphQLInt,
  },
  page: {
    type: GraphQLInt,
  },
};
