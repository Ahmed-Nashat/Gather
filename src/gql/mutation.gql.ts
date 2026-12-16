import { GraphQLObjectType, GraphQLString } from "graphql";
import { userGQLSchema } from "../modules/user/gql/user.gql.js";

export const mutation = new GraphQLObjectType({
  name: "rootMutation",
  fields: {
    ...userGQLSchema.userMutation(),
  },
});
