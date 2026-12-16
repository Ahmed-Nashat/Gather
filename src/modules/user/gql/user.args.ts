import {
  GraphQLID,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";

export const getUserByIdArgs = {
  id: {
    type: new GraphQLNonNull(GraphQLID),
  },
};

const updateUserProfileInput = new GraphQLObjectType({
  name: "updateUserProfileInput ",
  fields: {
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
