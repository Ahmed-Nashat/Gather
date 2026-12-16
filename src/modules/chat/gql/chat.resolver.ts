import type { IChat } from "../../../common/index.js";

interface IListChatType {
  data: IChat[];
  meta: {
    count: number;
    totalPages: number;
    currentPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  message: string;
}

export class ChatResolver {
  listChat = async () => {}
}

export const chatResolver = new ChatResolver();
