import { Router } from 'express';
import { createLead, deleteLead, exportLeadsCsv, getLeadById, listLeads, updateLead } from '../controllers/lead.controller';
import { requireAuth, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { leadCreateSchema, leadIdSchema, leadUpdateSchema, listLeadQuerySchema } from '../validators/lead';

export const leadRouter = Router();

leadRouter.use(requireAuth);
leadRouter.get('/export', validate({ query: listLeadQuerySchema }), asyncHandler(exportLeadsCsv));
leadRouter.get('/', validate({ query: listLeadQuerySchema }), asyncHandler(listLeads));
leadRouter.post('/', validate({ body: leadCreateSchema }), asyncHandler(createLead));
leadRouter.get('/:id', validate({ params: leadIdSchema }), asyncHandler(getLeadById));
leadRouter.put('/:id', validate({ params: leadIdSchema, body: leadUpdateSchema }), asyncHandler(updateLead));
leadRouter.delete('/:id', validate({ params: leadIdSchema }), requireRole('admin'), asyncHandler(deleteLead));
