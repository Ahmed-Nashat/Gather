import {
  GraphQLBoolean,
  GraphQLEnumType,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
  GraphQLObjectType,
  GraphQLString,
} from "graphql";
import { enums } from "../../../common/index.js";

const GQLAvailabliityEnum = new GraphQLEnumType({
  name: "GQLAvailabliityEnum",
  values: {
    public: { value: enums.availabliityEnum.public },
    friends: { value: enums.availabliityEnum.friends },
    onlyMe: { value: enums.availabliityEnum.onlyMe },
  },
});

// cause we make populate
export const selectUserType = new GraphQLObjectType({
  name: "selectUserType",
  fields: {
    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    image: { type: GraphQLString },
  },
});

const oneReplyType = new GraphQLObjectType({
  name: "oneReplyType",
  fields: {
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    createdBy: { type: selectUserType },
  },
});

const oneCommentType = new GraphQLObjectType({
  name: "oneCommentType",
  fields: {
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    createdBy: { type: selectUserType },
    replies: { type: new GraphQLList(oneReplyType) },
  },
});

const oneReactType = new GraphQLObjectType({
  name: "oneReactType",
  fields: {
    targetId: { type: GraphQLID },
    createdBy: { type: GraphQLID },
    createdAt: { type: GraphQLString },
  },
});

export const onePostType = new GraphQLObjectType({
  name: "onePostType",
  fields: {
    content: { type: GraphQLString },
    attachments: { type: new GraphQLList(GraphQLString) },
    folderId: { type: new GraphQLList(GraphQLID) },
    tags: { type: new GraphQLList(selectUserType) },
    availability: { type: GQLAvailabliityEnum },
    createdBy: { type: selectUserType },
    comments: { type: new GraphQLList(oneCommentType) },
    createdAt: { type: GraphQLString },
    reacts: { type: new GraphQLList(oneReactType) },
  },
});

export const metaType = new GraphQLObjectType({
  name: "meta",
  fields: {
    count: { type: GraphQLInt },
    totalPages: { type: GraphQLInt },
    currentPage: { type: GraphQLInt },
    hasNextPage: { type: GraphQLBoolean },
    hasPreviousPage: { type: GraphQLBoolean },
  },
});

export const listPostsResponse = new GraphQLObjectType({
  name: "listPosts",
  fields: {
    message: { type: GraphQLString },
    data: { type: new GraphQLList(onePostType) },
    meta: { type: metaType },
  },
});
