import { Router } from 'express';
import { authRouter } from './auth.routes';
import { dashboardRouter } from './dashboard.routes';
import { leadRouter } from './lead.routes';

export const apiRouter = Router();

// API index for convenience
apiRouter.get('/', (_req, res) => {
	return res.json({
		success: true,
		message: 'Lead Dashboard API',
		endpoints: {
			auth: '/api/auth',
			leads: '/api/leads',
			dashboard: '/api/dashboard',
			health: '/health',
		},
	});
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/dashboard', dashboardRouter);
apiRouter.use('/leads', leadRouter);
