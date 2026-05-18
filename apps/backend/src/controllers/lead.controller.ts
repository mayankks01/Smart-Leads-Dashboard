import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { Lead } from '../models/Lead';
import { ApiError } from '../utils/ApiError';
import { buildCsv } from '../utils/csv';
import { sendResponse } from '../utils/sendResponse';

const buildAccessMatch = (user: NonNullable<Request['user']>) => {
  return user.role === 'admin' ? {} : { owner: new Types.ObjectId(user.id) };
};

const buildSearchFilter = (search?: string) => {
  if (!search) {
    return {};
  }

  return {
    $or: [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ],
  };
};

export const createLead = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const lead = await Lead.create({
    ...req.body,
    owner: new Types.ObjectId(req.user.id),
  });

  return sendResponse(res, 201, lead);
};

export const listLeads = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const page = Number(req.query.page ?? 1);
  const limit = 10;
  const skip = (page - 1) * limit;
  const baseFilter = buildAccessMatch(req.user);
  const queryFilter = {
    ...baseFilter,
    ...(req.query.status ? { status: req.query.status } : {}),
    ...(req.query.source ? { source: req.query.source } : {}),
    ...buildSearchFilter(req.query.search as string | undefined),
  };
  const sort = req.query.sort === 'oldest' ? { createdAt: 1 as const } : { createdAt: -1 as const };

  const [total, leads] = await Promise.all([
    Lead.countDocuments(queryFilter),
    Lead.find(queryFilter).sort(sort).skip(skip).limit(limit).populate('owner', 'name email role').lean(),
  ]);

  return sendResponse(res, 200, leads, {
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      hasNext: skip + leads.length < total,
      hasPrev: page > 1,
    },
  });
};

export const getLeadById = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const lead = await Lead.findById(req.params.id).populate('owner', 'name email role').lean();

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  if (req.user.role !== 'admin' && String(lead.owner?._id ?? lead.owner) !== req.user.id) {
    throw new ApiError(403, 'You do not have permission to access this lead');
  }

  return sendResponse(res, 200, lead);
};

export const updateLead = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  if (req.user.role !== 'admin' && String(lead.owner) !== req.user.id) {
    throw new ApiError(403, 'You do not have permission to update this lead');
  }

  lead.set(req.body);
  await lead.save();

  return sendResponse(res, 200, lead);
};

export const deleteLead = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    throw new ApiError(404, 'Lead not found');
  }

  if (req.user.role !== 'admin' && String(lead.owner) !== req.user.id) {
    throw new ApiError(403, 'You do not have permission to delete this lead');
  }

  await lead.deleteOne();
  return sendResponse(res, 200, { id: req.params.id });
};

export const exportLeadsCsv = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'Authentication token is required');
  }

  const queryFilter = {
    ...buildAccessMatch(req.user),
    ...(req.query.status ? { status: req.query.status } : {}),
    ...(req.query.source ? { source: req.query.source } : {}),
    ...buildSearchFilter(req.query.search as string | undefined),
  };

  const leads = await Lead.find(queryFilter).sort({ createdAt: -1 }).lean();
  const csv = buildCsv(
    leads.map((lead) => ({
      Name: lead.name,
      Email: lead.email,
      Status: lead.status,
      Source: lead.source,
      'Created At': new Date(lead.createdAt).toISOString(),
    }))
  );

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="leads-export.csv"');
  return res.status(200).send(csv);
};
