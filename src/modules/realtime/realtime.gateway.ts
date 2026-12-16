import { Server } from "socket.io";
import { type ISocket, services, enums } from "../../common/index.js";
import {
  tokenService,
  type TokenService,
} from "../../common/utils/token.service.js";
import type { HUser } from "../../database/index.js";
import type { Server as ServerHttp } from "http";
import {
  chatGateway,
  type ChatGateway,
} from "../chat/realTime/chat.gateway.js";
import { NotFoundException } from "../../common/exceptions/application.exception.js";

export class RealTimeGateWay {
  private io: Server | null;
  private readonly tokenService: TokenService;
  private readonly chatGateway: ChatGateway;
  constructor() {
    this.tokenService = tokenService;
    this.chatGateway = chatGateway;
    this.io = null;
  }

  getIo() {
    return this.io;
  }

  private auth = async (socket: ISocket, next: (error?: Error) => void) => {
    try {
      const token = socket.handshake.auth.token;
      const user = await this.tokenService.verifyToken({
        token,
        tokenType: enums.tokenTypesEnum.access,
      });
      if (!user) return next(new NotFoundException("User not found"));

      // instead of saving the user sockets in the redis
      socket.user = user as HUser;
      socket.data.userId = socket.user._id.toString();
      const userId = socket.data.userId;
      socket.join(`user:${userId}`);
      next();
    } catch (error) {
      next(error instanceof Error ? error : new Error("Authentication failed"));
    }
  };

  initIO(server: ServerHttp) {
    const io = new Server(server, {
      cors: {
        origin: "http://localhost:5501",
        methods: ["GET", "POST"],
      },
    });
    this.io = io;
    io.use(this.auth);
    io.on("connection", async (socket: ISocket) => {
      this.chatGateway.registerEvent(socket, io);
      this.chatGateway.disconnectEvent(socket, io);
      const user = socket.user;
      const userName = {
        firstName: user?.firstName,
        lastName: user?.lastName,
      };
      const userId = socket.data.userId;
      const room = `user:${userId}`;
      const sockets = await io.in(room).fetchSockets();
      // more than 1 means they already have another tab connected
      if (sockets.length === 1) io.emit("user_online", { userId });

      socket.emit("user_name", userName);
    });
    return io;
  }
}

export const realTimeGateWay = new RealTimeGateWay();
