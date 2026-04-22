import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { errorMiddleware } from './middleware/error';
import { logger } from './utils/logger';

const app: Express = express();

// Middlewares
app.use(helmet());
app.use(
  cors({
    origin: process.env.APP_URL || 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
import authRoutes from './api/auth/auth.routes';
import adminRoutes from './api/admin/admin.routes';
import repositoryRoutes from './api/repositories/repository.routes';
import reviewRoutes from './api/reviews/review.routes';
import securityRoutes from './api/security/security.routes';
import aiDetectionRoutes from './api/ai-detection/aiDetection.routes';
import githubRoutes from './api/github/github.routes';
import analyticsRoutes from './api/analytics/analytics.routes';
import teamRoutes from './api/teams/team.routes';
import notificationRoutes from './api/notifications/notification.routes';
import subscriptionRoutes from './api/subscriptions/subscription.routes';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './docs/swagger';
import { serve } from 'inngest/express';
import { inngest } from './jobs/inngest-client';
import { githubPRReviewJob } from './jobs/github-pr-review.job';
import { repositoryIndexingJob } from './jobs/repository-indexing.job';

// Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/repositories', repositoryRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/ai-detection', aiDetectionRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/subscriptions', subscriptionRoutes);

// Inngest
app.use(
  '/api/inngest',
  serve({
    client: inngest,
    functions: [githubPRReviewJob, repositoryIndexingJob],
  }),
);

// Error Handling
app.use(errorMiddleware);

export { app };
