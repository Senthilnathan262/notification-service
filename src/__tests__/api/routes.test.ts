import express from 'express';
import request from 'supertest';
import { notificationRoutes } from '../../api/routes';
import { queueManagementService } from '../../services/queue.service';

jest.mock('../../services/queue.service', () => ({
  queueManagementService: {
    queueEmail: jest.fn(),
    getQueueStatus: jest.fn(),
  }
}));

const app = express();
app.use(express.json());
app.use('/api/notifications', notificationRoutes);
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  res.status(400).json({ error: err.message });
});

describe('Notification API Routes', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/notifications/email', () => {
    it('should queue email job successfully', async () => {
      const mockJobId = 'job-123';
      (queueManagementService.queueEmail as jest.Mock).mockResolvedValue(mockJobId);

      const payload = {
        to: 'test@example.com',
        subject: 'Test Subject',
        message: 'Hello World',
      };

      const response = await request(app)
        .post('/api/notifications/email')
        .send(payload);

      expect(response.status).toBe(202);
      expect(response.body).toEqual({
        success: true,
        message: 'Email job queued successfully',
        jobId: mockJobId,
      });
      expect(queueManagementService.queueEmail).toHaveBeenCalledWith(payload);
    });

    it('should fail if required fields are missing', async () => {
      const payload = {
        to: 'test@example.com',
        // missing subject and message
      };

      const response = await request(app)
        .post('/api/notifications/email')
        .send(payload);

      expect(response.status).toBe(400);
      expect(queueManagementService.queueEmail).not.toHaveBeenCalled();
    });

    it('should fail if email is invalid', async () => {
      const payload = {
        to: 'invalid-email',
        subject: 'Subject',
        message: 'Message',
      };

      const response = await request(app)
        .post('/api/notifications/email')
        .send(payload);

      expect(response.status).toBe(400);
      expect(queueManagementService.queueEmail).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/notifications/queue-status', () => {
    it('should return queue status successfully', async () => {
      const mockStatus = { waiting: 1, active: 0, completed: 5, failed: 0 };
      (queueManagementService.getQueueStatus as jest.Mock).mockResolvedValue(mockStatus);

      const response = await request(app).get('/api/notifications/queue-status');

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockStatus);
      expect(queueManagementService.getQueueStatus).toHaveBeenCalled();
    });

    it('should handle errors when fetching status fails', async () => {
      (queueManagementService.getQueueStatus as jest.Mock).mockRejectedValue(new Error('Queue Error'));

      const response = await request(app).get('/api/notifications/queue-status');

      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: 'Queue Error' });
    });
  });
});
