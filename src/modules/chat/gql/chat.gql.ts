import { listChatArgs } from "./chat.args.js";
import { chatResolver, type ChatResolver } from "./chat.resolver.js";
import { chatHistoryResponse } from "./chat.types.js";

class ChatGQLSchema {
  private readonly chatResolver: ChatResolver;
  constructor() {
    this.chatResolver = chatResolver;
  }

  // connect the query arguments, reslver and response type together 
  chatQuery() {
    return {
      listChat: {
        type: chatHistoryResponse,
        args: listChatArgs,
        resolve: this.chatResolver.listChat,
      },
    };
  }
}

export const chatGQLSchema = new ChatGQLSchema();
