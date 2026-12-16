# Gather

**Social media APIs and real-time chat built with TypeScript, Express, GraphQL, and Socket.IO.**

Gather combines social features with persistent direct and group conversations. The backend exposes REST endpoints and an authenticated GraphQL API, while Socket.IO handles live messages, typing events, and presence updates. A responsive HTML, CSS, and JavaScript client connects the login and chat workflows.

## Features

### Authentication and accounts

- Email/password registration and login, email confirmation with OTPs, and Google ID-token sign-in logic.
- JWT access and refresh tokens, refresh-token rotation, and Redis-backed token revocation.
- Password hashing with bcrypt and encryption utilities for phone numbers.
- Redis-backed OTP expiration, failed-attempt counters, and short-lived user caching.
- User profiles, profile and cover image upload endpoints, and public/private account settings.
- User search, suggestions, follow/unfollow, private-account follow requests, and blocking.

### Social content

- Post creation, update, listing, and soft deletion.
- Image attachments, mentions, and public, friends, or only-me visibility options.
- Comments and nested replies, including editing and descendant cleanup when deleting a thread.
- Adding, removing, and listing post likes.
- Stored comment/reply notifications with pagination, unseen counts, and seen-state updates.
- Firebase Cloud Messaging integration for push notifications, including mentions and login events.

### Real-time conversations

- JWT authentication during the Socket.IO handshake.
- Direct messaging between existing friends, with conversation creation on the first message.
- Group creation and listing, optional group covers, and paginated message history.
- Group membership checks for room access, messages, and typing events.
- Messages saved in MongoDB before confirmation and recipient broadcasts.
- Direct and group typing events and online/offline presence broadcasts.
- User rooms that account for multiple connected tabs when announcing presence changes.

### Chat frontend

- Responsive conversation list and full-screen mobile chat navigation.
- Message previews, timestamps, date separators, and grouped message timestamps.
- Session-local unread badges, connection feedback, retry controls, and profile/settings dialogs.
- Cream and blue styling with SVG icons and a matching favicon.
- A demo mode that stores sample messages only in the current browser.

## Technology

| Area | Technologies |
| --- | --- |
| Backend | Node.js, TypeScript, Express |
| APIs | REST, GraphQL, graphql-http |
| Real-time communication | Socket.IO |
| Database | MongoDB, Mongoose |
| Temporary data and caching | Redis |
| Media | Amazon S3, AWS SDK, Multer, file-type |
| Notifications and email | Firebase Admin / FCM, Nodemailer |
| Authentication and validation | JSON Web Tokens, bcrypt, Zod |
| Frontend | HTML, CSS, JavaScript |

## Architecture

The backend separates transport handling from business logic and database access:

- REST controllers validate requests and call services.
- GraphQL resolvers validate arguments and reuse services for posts, profiles, and chat history.
- Socket gateways authenticate connections, register events, and route messages through rooms.
- Services implement application behavior and call typed repositories.
- A generic Mongoose repository provides shared CRUD and pagination operations.

MongoDB stores application records. Redis stores temporary authentication data, revocation records, FCM token sets, and cached users. S3 stores uploaded media; the backend also exposes an asset-streaming route.

```text
src/
  main.ts                 Express, GraphQL, asset streaming, and socket startup
  modules/
    auth/                 Authentication and OTP helpers
    user/                 Profiles, relationships, discovery, and user GraphQL
    post/                 Posts, media, visibility, and post GraphQL
    comment/              Comments and nested replies
    likes/                Post likes
    notification/         Stored notification APIs
    chat/                 Chat APIs, GraphQL, and socket events
    realtime/             Socket.IO initialization and authentication
  gql/                    Root query, mutation, and schema
  database/               MongoDB / Redis connections and Mongoose models
  common/                 Repositories, validation, security, and shared services
frontend/
  chat/                   Login and messaging client
  index.html              Separate Firebase notification tester
```

## Local setup

### 1. Install dependencies

Use Node.js and npm versions compatible with the dependencies in `package.json`, with MongoDB and Redis available locally or through hosted services.

```sh
git clone https://github.com/Ahmed-Nashat/Gather.git
cd Gather
npm install
```

The development script invokes `tsc`. If TypeScript is not already available in your environment, install it locally:

```sh
npm install --save-dev typescript
```

### 2. Configure the environment

Copy `.env.example` to `.env` and fill in the values. The application loads `.env.<NODE_ENV>` when that file exists, otherwise `.env`.

| Variables | Purpose |
| --- | --- |
| `DB_URI`, `REDIS_URI` | Database and Redis connections |
| `USER_ACCESS_SECRET_KEY`, `USER_REFRESH_SECRET_KEY` | User token signing secrets |
| `ADMIN_ACCESS_SECRET_KEY`, `ADMIN_REFRESH_SECRET_KEY` | Admin token signing secrets |
| `ACCESS_EX`, `REFRESH_EX` | Numeric token lifetimes in seconds |
| `HASH_SALT` | bcrypt hashing rounds |
| `ENC_ALGO`, `KEY`, `IV_LENGTH` | Compatible cipher algorithm, hexadecimal key, and IV length |
| `APP_EMAIL`, `APP_PASSWORD` | Gmail sender account and application password |
| `GOOGLE_CLIENT_ID` | Audience for Google ID-token verification |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_BUCKET_NAME` | S3 configuration |
| `MAX_RETRIES`, `MAX_SEND_RETRIES` | Authentication / OTP attempt and resend limits |

The example environment file is incomplete: add `HASH_SALT`, the AWS variables, and `MAX_RETRIES` listed above. The authentication code reads `MAX_RETRIES`, rather than the example's `MAX_OTP_RETRIES`.

The active notification service loads a Firebase Admin service-account file named `firebase.json` from the project root during startup. Supply that local file before starting the backend. The separate Application Default Credentials helper is not the initialization path currently used by that service. Keep credentials outside version control.

The backend currently listens on port **3000**. Setting `PORT` does not change the hardcoded listener. Socket.IO currently allows the chat origin **http://localhost:5501**; update the gateway configuration for a different frontend origin.

### 3. Compile and run

```sh
npx tsc
npm run start:dev
```

The initial compilation creates `dist/main.js`. The development command then runs the TypeScript watcher and Node's watch mode together.

### 4. Open the chat client

In another terminal, from the project root:

```sh
python -m http.server 5501 --directory frontend/chat
```

Open **http://localhost:5501**. Use an existing account, or choose **Explore the demo** to try the interface without a backend. Demo messages are local sample data.

The chat client uses REST for authentication, profiles, group lists, and history. It uses Socket.IO for live communication. It does not currently call GraphQL. The browser loads fonts and the Socket.IO client from external services.

## GraphQL API

Endpoint: `http://localhost:3000/graphql`

Send `Authorization: Bearer <access-token>` with requests. Authentication supplies the current user through the GraphQL context. Operations use Zod validation and explicit GraphQL types.

| Operation | Type | Behavior |
| --- | --- | --- |
| `listPosts(page, limit)` | Query | Paginated posts through the post service |
| `listChat(friendId, page, limit)` | Query | Direct conversation and paginated messages |
| `getUserById(id)` | Query | Admin-authorized user lookup |
| `updatedUserProfile(input)` | Mutation | Update the authenticated user's profile |

Example post query:

```graphql
query {
  listPosts(page: 1, limit: 5) {
    message
    data {
      content
      attachments
      createdBy { firstName lastName }
    }
    meta { count currentPage totalPages hasNextPage }
  }
}
```

Example chat query, using an existing friend's MongoDB ID:

```graphql
query ChatHistory($friendId: ID!) {
  listChat(friendId: $friendId, page: 1, limit: 20) {
    chat { _id }
    messages {
      data { _id content createdBy createdAt }
      meta { currentPage hasNextPage }
    }
  }
}
```

Example profile mutation; the operation name `updatedUserProfile` matches the current schema:

```graphql
mutation {
  updatedUserProfile(input: { firstName: "Ahmed", lastName: "Nashaat" }) {
    message
    user { firstName lastName }
  }
}
```

Live chat events use Socket.IO; the GraphQL schema does not define subscriptions.

## Socket.IO events

Connect to `http://localhost:3000` with `auth: { token: accessToken }`. The server verifies the token and joins the connection to `user:<userId>`.

| Direction | Event | Payload / purpose |
| --- | --- | --- |
| Client → server | `send_message` | `{ content, sendTo }` for a direct message |
| Client → server | `sendGroupMessage` | `{ content, groupId }` for a group message |
| Client → server | `join_room` | `{ roomId }`, checked against group membership |
| Client → server | `typing` | `{ sendTo }` |
| Client → server | `group:typing` / `group:stop_typing` | `{ groupId }` |
| Server → client | `successmessage` | Confirmation after message persistence |
| Server → client | `new_message` | Incoming direct or group message |
| Server → client | `user_typing` | Direct typing information |
| Server → client | `group:user_typing` / `group:user_stop_typing` | Group typing information |
| Server → client | `user_online` / `user_offline` | Presence changes containing `userId` |
| Server → client | `custom-error` | Chat validation or operation failure |

Message content is validated at 5–5,000 characters. Direct sends require an existing friendship; group operations require membership. Stored history is paginated through REST or the direct-chat GraphQL query.

## REST modules

| Prefix | Responsibilities |
| --- | --- |
| `/auth` | Signup, email confirmation, login, Google sign-in, logout, refresh |
| `/user` | Profiles, media, search, suggestions, relationships, account administration |
| `/post` | Posts and nested `/:postId/comment` routes |
| `/like` | Add, remove, and list post likes |
| `/notifications` | List, mark seen, and delete stored notifications |
| `/chat` | Direct history, group creation/listing, and group history |
| `/uploads/*path` | Stream an asset from S3 by its object key |

## Current scope

- The frontend concentrates on login and messaging; the social API modules are broader than the current UI.
- Two-factor verification and password-recovery service methods exist, but complete public route/UI flows are not wired up.
- The separate friend-request implementation still has route/field inconsistencies; friendship creation should not be treated as a complete frontend workflow.
- Unread badges are tracked locally during the current session. A server confirmation means the message was saved, not delivered or read.
- The notification tester's `POST /` request does not match an active backend route; use the implemented notification integrations rather than treating the tester as a complete flow.
- Some frontend README notes describe earlier backend behavior. Current controllers, resolvers, and socket handlers are authoritative.
- No automated backend test command is declared in `package.json`. Type-check with `npx tsc --noEmit`; end-to-end checks require the configured external services.

## License

The package declares the ISC license in `package.json`.
