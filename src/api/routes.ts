import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { queueManagementService } from "../services/queue.service";

const router = Router();

const emailRequestSchema = z.object({
  to: z.email("Invalid email address"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(1, "Message is required"),
  throwError: z.boolean().optional(),
});

router.post(
  "/email",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = emailRequestSchema.parse(req.body);

      const jobId = await queueManagementService.queueEmail(data);

      res.status(202).json({
        success: true,
        message: "Email job queued successfully",
        jobId,
      });
    } catch (error) {
      next(error);
    }
  },
);

router.get(
  "/queue-status",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const status = await queueManagementService.getQueueStatus();
      res.status(200).json(status);
    } catch (error) {
      next(error);
    }
  },
);

export const notificationRoutes = router;
