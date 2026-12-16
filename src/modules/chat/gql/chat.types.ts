import {
  GraphQLEnumType,
  GraphQLID,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { chatTypeEnum } from "../../../common/enum/chat.enum.js";
import { metaType } from "../../post/gql/post.types.js";

const chatType = new GraphQLEnumType({
  name: "chatType",
  values: {
    chat: { value: chatTypeEnum.ovo },
    group: { value: chatTypeEnum.group },
  },
});

export const oneMessageType = new GraphQLObjectType({
  name: "oneMessageType",
  fields: {
    _id: { type: GraphQLID },
    content: { type: GraphQLString },
    chatId: { type: GraphQLID },
    createdBy: { type: GraphQLID },
    createdAt: {
      type: GraphQLString,
      resolve: (message) => message.createdAt?.toISOString(),
    },
  },
});

export const oneChatType = new GraphQLObjectType({
  name: "oneChatType",
  fields: {
    _id: { type: GraphQLID },
    type: { type: chatType },
    participants: { type: new GraphQLList(GraphQLID) },
    groupName: { type: GraphQLString },
    groupCover: { type: GraphQLString },
  },
});

export const messagePageType = new GraphQLObjectType({
  name: "messagePageType",
  fields: {
    data: { type: new GraphQLList(oneMessageType) },
    meta: { type: metaType },
  },
});

export const chatHistoryResponse = new GraphQLObjectType({
  name: "chatHistoryResponse",
  fields: {
    chat: { type: oneChatType },
    messages: { type: messagePageType },
  },
});
