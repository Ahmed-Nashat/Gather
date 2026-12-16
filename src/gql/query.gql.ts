import { GraphQLObjectType } from "graphql";
import { userGQLSchema } from "../modules/user/gql/user.gql.js";
import { postGQLSchema } from "../modules/post/gql/post.gql.js";
import { chatGQLSchema } from "../modules/chat/gql/chat.gql.js";

export const query = new GraphQLObjectType({
  name: "rootQuery",
  description: "root query",
  fields: {
    ...userGQLSchema.userQuery(),
    ...postGQLSchema.postQuery(),
    ...chatGQLSchema.chatQuery(),
  },
});
