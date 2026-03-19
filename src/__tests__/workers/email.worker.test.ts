const mockWorker = jest.fn().mockImplementation(() => ({
  on: jest.fn(),
  close: jest.fn(),
}));

jest.mock("bullmq", () => ({
  Worker: mockWorker,
}));

jest.mock("../../mail/mailer.service");
jest.mock("../../socket/socket.service");
jest.mock("../../config/redis.config", () => ({
  redisConnection: {
    status: "ready",
    on: jest.fn(),
  },
}));
jest.mock("../../utils/logger", () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
  },
}));

describe("Email Worker", () => {
  let processor: Function;
  let mailerServiceMock: any;
  let socketServiceMock: any;

  beforeAll(() => {
    // Dynamic require to ensure mocks are applied first
    require("../../workers/email.worker");

    // Import mocked services
    const mailerModule = require("../../mail/mailer.service");
    mailerServiceMock = mailerModule.mailerService;

    const socketModule = require("../../socket/socket.service");
    socketServiceMock = socketModule.socketService;

    // Extract the processor function passed to the BullMQ Worker constructor
    processor = mockWorker.mock.calls[0][1];
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should process job correctly and call mailerService successfully", async () => {
    const mockJobParams = {
      id: "job-1",
      data: {
        to: "test@example.com",
        subject: "Test",
        message: "Hello",
      },
      opts: { attempts: 3 },
      attemptsMade: 0,
    };

    (mailerServiceMock.sendMail as jest.Mock).mockResolvedValue("msg-id-123");

    await processor(mockJobParams);

    expect(socketServiceMock.emitStatusChange).toHaveBeenCalledWith(
      "test@example.com",
      "processing",
    );
    expect(mailerServiceMock.sendMail).toHaveBeenCalledWith(
      "test@example.com",
      "Test",
      "Hello",
    );
  });

  it("should throw simulated error when throwError is true", async () => {
    const mockJobParams = {
      id: "job-2",
      data: {
        to: "test@example.com",
        subject: "Test",
        message: "Hello",
        throwError: true,
      },
      opts: { attempts: 3 },
      attemptsMade: 0,
    };

    await expect(processor(mockJobParams)).rejects.toThrow(
      "Simulated worker error",
    );

    // Status should not be emitted before throwing simulated error (based on code order)
    expect(socketServiceMock.emitStatusChange).not.toHaveBeenCalled();
    expect(mailerServiceMock.sendMail).not.toHaveBeenCalled();
  });

  it("should throw error when mailerService fails", async () => {
    const mockJobParams = {
      id: "job-3",
      data: {
        to: "fail@example.com",
        subject: "Test",
        message: "Hello",
      },
      opts: { attempts: 3 },
      attemptsMade: 0,
    };

    const error = new Error("SMTP Error");
    (mailerServiceMock.sendMail as jest.Mock).mockRejectedValue(error);

    await expect(processor(mockJobParams)).rejects.toThrow("SMTP Error");

    expect(socketServiceMock.emitStatusChange).toHaveBeenCalledWith(
      "fail@example.com",
      "processing",
    );
    expect(mailerServiceMock.sendMail).toHaveBeenCalledWith(
      "fail@example.com",
      "Test",
      "Hello",
    );
  });
});
