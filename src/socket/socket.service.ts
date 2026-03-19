import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { logger } from '../utils/logger';
import { SOCKET_TOPICS, JobStatusType } from '../constants';

class SocketService {
  private io!: Server;

  public initialize(httpServer: HttpServer) {
    this.io = new Server(httpServer, {
      cors: {
        origin: '*',
      },
    });

    this.io.on('connection', (socket: Socket) => {
      logger.info(`📡 Socket client connected: ${socket.id}`);
      
      socket.on('disconnect', () => {
        logger.info(`🔌 Socket client disconnected: ${socket.id}`);
      });
    });
  }

  public emitStatusChange(email: string, status: JobStatusType) {
    if (!this.io) {
      logger.warn('Socket server not initialized. Unable to emit event.');
      return;
    }

    const payload = {
      email,
      status,
      timestamp: new Date().toISOString(),
    };

    logger.info({ payload }, `📢 Broadcasting ${SOCKET_TOPICS.NOTIFICATION_STATUS}`);
    this.io.emit(SOCKET_TOPICS.NOTIFICATION_STATUS, payload);
  }
}

export const socketService = new SocketService();
