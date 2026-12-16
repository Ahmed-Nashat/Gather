import type { Server, Socket } from "socket.io";
import { ChatEvents, chatEvents } from "./chat.events.js";
import {
  cacheService,
  type CacheService,
} from "../../../common/services/cache.service.js";
import type { ISocket } from "../../../common/index.js";

export class ChatGateway {
  private readonly chatEvents: ChatEvents;
  private readonly cacheService: CacheService;
  constructor() {
    this.chatEvents = chatEvents;
    this.cacheService = cacheService;
  }

  registerEvent(socket: Socket, io: Server) {
    this.chatEvents.hello(socket, io);
    this.chatEvents.recieveMessage(socket, io);
    this.chatEvents.sendGroupMessage(socket, io);
    this.chatEvents.joinRoom(socket, io);
    this.chatEvents.groupStopTyping(socket, io);
    this.chatEvents.groupTyping(socket, io);
    this.chatEvents.typing(socket, io);
  }

  disconnectEvent(socket: ISocket, io: Server) {
    socket.on("disconnect", async (data) => {
      try {
        const userId = socket.user!._id.toString() as string;
        const room = `user:${userId}`;
        const sockets = await io.in(room).fetchSockets();
        if (sockets.length === 0) io.emit("user_offline", { userId });
      } catch (e) {
        console.error("Could not update presence:", e);
      }
    });
  }
}

export const chatGateway = new ChatGateway();
