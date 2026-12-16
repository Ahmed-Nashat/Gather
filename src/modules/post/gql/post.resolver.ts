import { postService, type PostService } from "../post.service.js";
import type { HUser } from "../../../database/index.js";
import { GQLValidator, type IPost } from "../../../common/index.js";
import { listPostsSchema } from "./post.schema.js";
import type { listPostsDTO } from "./listPost.dto.js";

interface IListPostsType {
  data: IPost[];
  meta: {
    count: number;
    totalPages: number;
    currentPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  message: string;
}

export class PostResolver {
  private readonly postService: PostService;
  constructor() {
    this.postService = postService;
    this.listPosts.bind(this);
  }

  listPosts = async (
    _: unknown,
    args: listPostsDTO,
    { user }: { user: HUser },
  ): Promise<IListPostsType> => {
    const validate: listPostsDTO = GQLValidator<listPostsDTO>(
      listPostsSchema,
      args,
    );
    const { page, limit } = validate;
    const data = await this.postService.listPosts({
      user: user as HUser,
      page: page!,
      limit: limit!,
    });

    return {
      message: "Posts fetched",
      ...data,
    };
  };
}

export const postResolver = new PostResolver();
