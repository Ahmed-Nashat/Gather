import { GQLValidator } from "../../../common/index.js";
import type { HUser } from "../../../database/index.js";
import { chatService, type ChatService } from "../chat.service.js";
import { listChatSchema } from "./chat.schema.js";
import type { listChatDTO } from "./listChat.dto.js";

export class ChatResolver {
  private readonly chatService: ChatService;
  constructor() {
    this.chatService = chatService;
  }

  listChat = async (
    _: unknown,
    args: listChatDTO,
    { user }: { user: HUser },
  ) => {
    const query = GQLValidator<listChatDTO>(listChatSchema, args);
    return await this.chatService.ovoChat({
      user,
      query,
    });
  };
}

export const chatResolver = new ChatResolver();
