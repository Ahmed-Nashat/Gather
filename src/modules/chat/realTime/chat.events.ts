import { Socket, type Server } from "socket.io";
import { socketValidator } from "../../../common/middleware/validator.js";
import {
  helloSchema,
  newGroupMessageSchema,
  newMessageSchema,
  typingSchema,
} from "../index.js";
import { chatService, ChatService } from "../chat.service.js";
import {
  chatRepo,
  exceptions,
  userRepo,
  type ChatRepo,
  type ISocket,
  type UserRepo,
} from "../../../common/index.js";
import type { HUser } from "../../../database/index.js";
import {
  cacheService,
  type CacheService,
} from "../../../common/services/cache.service.js";
import { chatTypeEnum } from "../../../common/enum/chat.enum.js";
import { Types } from "mongoose";

export class ChatEvents {
  private readonly chatService: ChatService;
  private readonly chatRepo: ChatRepo;
  private readonly userRepo: UserRepo;

  constructor() {
    this.chatService = chatService;
    this.chatRepo = chatRepo;
    this.userRepo = userRepo;
  }

  private async validateGroupMembership(groupId: string, userId: string) {
    if (!Types.ObjectId.isValid(groupId)) {
      throw new exceptions.NotFoundException("Group not found");
    }
    const group = await this.chatRepo.findOne({
      filter: {
        _id: new Types.ObjectId(groupId),
        participants: new Types.ObjectId(userId),
        type: chatTypeEnum.group,
      },
    });
    if (!group) {
      throw new exceptions.NotFoundException("Group not found");
    }
    return group;
  }

  hello(socket: Socket, io: Server) {
    socket.on("helloo", (data: any) => {
      try {
        socketValidator(helloSchema, data);
        this.helloBE(io, data);
      } catch (e) {
        socket.emit("custom_error", e);
      }
    });
  }

  helloBE(io: Server, data: any) {
    io.emit("hellobe", {
      message: data,
    });
  }

  recieveMessage(socket: ISocket, io: Server) {
    socket.on("send_message", async (data) => {
      try {
        const { sendTo, content } = socketValidator(newMessageSchema, data);
        const message = await this.chatService.sendMessage({
          user: socket.user as HUser,
          sendTo,
          content,
        });

        const payload = {
          id: message._id.toString(),
          chatId: message.chatId.toString(),
          senderId: socket.user?._id.toString(),
          receiverId: sendTo,
          text: message.content,
          createdAt: message.createdAt,
        };

        socket.to(`user:${sendTo}`).emit("new_message", payload);
        io.to(`user:${socket.data.userId}`).emit("successmessage", payload);
      } catch (e) {
        socket.emit("custom-error", e);
      }
    });
  }

  sendGroupMessage(socket: ISocket, io: Server) {
    socket.on("sendGroupMessage", async (data) => {
      try {
        const { content, groupId } = socketValidator(
          newGroupMessageSchema,
          data,
        );

        const { group, message } = await this.chatService.sendGroupMessage(
          { content, groupId },
          socket.user as HUser,
        );

        const payload = {
          id: message._id.toString(),
          chatId: groupId,
          chatType: chatTypeEnum.group,
          senderId: socket.user!._id.toString(),
          text: content,
          createdAt: message.createdAt,
        };

        socket.to(groupId).emit("new_message", payload);

        io.to(`user:${socket.data.userId}`).emit("successmessage", payload);
      } catch (error) {
        socket.emit("custom-error", {
          message:
            error instanceof exceptions.ApllicationException
              ? error.message
              : "Could not send group message.",
        });
      }
    });
  }

  joinRoom(socket: ISocket, io: Server) {
    socket.on("join_room", async (data) => {
      try {
        const { roomId } = data;
        if (!roomId || typeof roomId !== "string") {
          throw new exceptions.NotFoundException("Invalid room ID");
        }
        await this.validateGroupMembership(roomId, socket.user!._id.toString());
        socket.join(roomId);
      } catch (error) {
        socket.emit("custom-error", {
          message: "Could not join group room.",
        });
      }
    });
  }

  groupTyping(socket: ISocket, io: Server) {
    socket.on("group:typing", async (data) => {
      try {
        const { groupId } = data;
        await this.validateGroupMembership(
          groupId,
          socket.user!._id.toString(),
        );
        if (!socket.rooms.has(groupId)) {
          throw new exceptions.NotFoundException("Not joined to group room");
        }
        socket.to(groupId).emit("group:user_typing", {
          groupId,
          userId: socket.user!._id.toString(),
          firstName: socket.user?.firstName,
          lastName: socket.user?.lastName,
        });
      } catch (error) {
        socket.emit("custom-error", {
          message: "Could not update typing status.",
        });
      }
    });
  }

  groupStopTyping(socket: ISocket, io: Server) {
    socket.on("group:stop_typing", async (data) => {
      try {
        const { groupId } = data;
        await this.validateGroupMembership(
          groupId,
          socket.user!._id.toString(),
        );
        if (!socket.rooms.has(groupId)) {
          throw new exceptions.NotFoundException("Not joined to group room");
        }
        socket.to(groupId).emit("group:user_stop_typing", {
          userId: socket.user!._id.toString(),
        });
      } catch (error) {
        socket.emit("custom-error", {
          message: "Could not update typing status.",
        });
      }
    });
  }

  typing(socket: ISocket, io: Server) {
    socket.on("typing", async (data) => {
      try {
        const { sendTo } = socketValidator(typingSchema, data);
        const userId = socket.user?._id.toString();
        const friend = await this.userRepo.findOne({
          filter: {
            _id: new Types.ObjectId(sendTo),
            // must be a friend
            friends: {
              $elemMatch: { $eq: socket.user?._id },
            },
          },
        });
        if (!friend)
          throw new exceptions.BadRequestException("Invalid friend id");

        socket.to(`user:${sendTo}`).emit("user_typing", {
          userId,
          firstName: socket.user?.firstName,
          lastName: socket.user?.lastName,
        });
      } catch (e) {
        socket.emit("custom-error", {
          message: "Could not update typing status.",
        });
      }
    });
  }
}

export const chatEvents = new ChatEvents();
