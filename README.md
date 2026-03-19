# Notification Service

A standalone Node.js (Express.js) service providing asynchronous email delivery and real-time WebSocket status updates. 

This service leverages **BullMQ** and **Redis** for robust background job processing (queueing, retries, and exponential backoff) and **Socket.io** to broadcast live status events to clients.

## Features
- **Email Queueing**: Submit email jobs via a REST API to be processed asynchronously.
- **Robust Processing**: Uses BullMQ for guaranteed execution, automatic retries, and failure handling.
- **WebSocket Notifications**: Broadcasts real-time job lifecycle events (e.g., `queued`, `processing`, `sent`, `failed`) directly to connected socket clients.
- **Queue status monitoring**: REST endpoint to easily check the health and sizes of the queue.

## Tech Stack
- **Framework**: Express.js (TypeScript)
- **Message Queue**: BullMQ
- **In-memory Store**: Redis
- **Mailing**: Nodemailer
- **Websockets**: Socket.IO
- **Validation**: Zod
- **Logging**: Pino

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v22+)
- [pnpm](https://pnpm.io/)
- [Docker & Docker Compose](https://www.docker.com/) 

### 1. Environment Configuration
Create a `.env` file in the root directory and configure your variables:
```env
# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=info

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=admin

# SMTP Configuration (Nodemailer)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
```

### 2. Running Locally (with Docker & Tilt)
The easiest way to boot the service—which automatically spins up a local isolated Redis container—is using Tilt or Docker Compose.

Using **Tilt** (Recommended for Live Reloading):
```bash
tilt up
```

Using **Docker Compose**:
```bash
docker compose up --build
```

### 3. Running Natively (Without Docker)
If you prefer to run the Node.js process directly on your host machine:

1. Ensure you have a Redis instance running locally. You can spin one up instantly:
   ```bash
   docker run --name local-redis -p 6379:6379 -d redis --requirepass admin
   ```
2. Update your `.env` so `REDIS_HOST=localhost`.
3. Install dependencies:
   ```bash
   pnpm install
   ```
4. Start the development server:
   ```bash
   pnpm run dev
   ```

---

## API Endpoints

### 1. Queue an Email
**POST** `/notifications/email`
```json
{
  "to": "user@example.com",
  "subject": "Welcome!",
  "message": "Thank you for signing up."
}
```
**Response (202 Accepted)**:
```json
{
  "success": true,
  "message": "Email job queued successfully",
  "jobId": "1"
}
```

### 2. Get Queue Status
**GET** `/notifications/queue-status`

**Response (200 OK)**:
```json
{
  "waiting": 0,
  "active": 1,
  "completed": 5,
  "failed": 0
}
```

---

## WebSocket Events

The server exposes a Socket.IO connection at `ws://localhost:3000` (mapped to `localhost:3020` if using Docker-compose).

Listen for real-time lifecycle updates on the `notification-status` topic:
```javascript
import { io } from "socket.io-client";

const socket = io("ws://localhost:3020");

socket.on("notification-status", (payload) => {
  console.log(payload);
  // Example output:
  // {
  //   "email": "user@example.com",
  //   "status": "processing", // queued, processing, sent, failed
  //   "timestamp": "2026-03-19T12:00:00.000Z"
  // }
});
```
