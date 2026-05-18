import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Lead } from '../models/Lead';
import { ApiError } from '../utils/ApiError';
import { sendResponse } from '../utils/sendResponse';

const buildAccessMatch = (user: NonNullable<Request['user']>) => {
  return user.role === 'admin' ? {} : { owner: new Types.ObjectId(user.id) };
};

export const getDashboardSummary = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const match = buildAccessMatch(req.user);

  const [total, newCount, contactedCount, qualifiedCount, lostCount, websiteCount, instagramCount, referralCount, recentLeads] = await Promise.all([
    Lead.countDocuments(match),
    Lead.countDocuments({ ...match, status: 'New' }),
    Lead.countDocuments({ ...match, status: 'Contacted' }),
    Lead.countDocuments({ ...match, status: 'Qualified' }),
    Lead.countDocuments({ ...match, status: 'Lost' }),
    Lead.countDocuments({ ...match, source: 'Website' }),
    Lead.countDocuments({ ...match, source: 'Instagram' }),
    Lead.countDocuments({ ...match, source: 'Referral' }),
    Lead.find(match).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return sendResponse(res, 200, {
    total,
    statuses: {
      New: newCount,
      Contacted: contactedCount,
      Qualified: qualifiedCount,
      Lost: lostCount,
    },
    sources: {
      Website: websiteCount,
      Instagram: instagramCount,
      Referral: referralCount,
    },
    recentLeads,
  });
};
