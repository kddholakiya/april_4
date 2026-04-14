process.env.NODE_ENV = 'test';

jest.mock('../helpers/common', () => {
  return jest.fn().mockImplementation(() => ({
    getUniversalEpochTime: jest.fn().mockResolvedValue(100000),
    SendMail: jest.fn().mockResolvedValue(undefined),
  }));
});

import Users from '../models/users';
import CronService from '../services/cron.service';

describe('CronJob activation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('Mock DB and test that users are activated after 15 mins', async () => {
    const findAllSpy = jest.spyOn(Users, 'findAll').mockResolvedValue([
      {
        userId: 1,
        fullname: 'Pending User',
        email: 'pending@example.com',
        status: false,
        createdAt: 100000 - 901,
      },
    ] as any);

    const updateSpy = jest.spyOn(Users, 'update').mockResolvedValue([1] as any);

    const cronService = new CronService();
    await cronService.activateUsersAfter15Minutes();

    expect(findAllSpy).toHaveBeenCalled();
    expect(updateSpy).toHaveBeenCalledWith(
      { status: true, updatedAt: 100000 },
      expect.objectContaining({
        where: {
          userId: expect.any(Object),
        },
      })
    );
  });
});
