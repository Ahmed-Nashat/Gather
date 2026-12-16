import { GraphQLID, GraphQLNonNull, GraphQLString } from "graphql";

export const getUserByIdArgs = {
  id: {
    type: new GraphQLNonNull(GraphQLID),
  },
};

export const updateUserProfile = {
  image: {
    type: GraphQLString,
  },
};
