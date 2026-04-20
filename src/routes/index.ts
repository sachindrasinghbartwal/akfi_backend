import { Router } from 'express';
import authRoutes from './auth.routes';

const router = Router();

router.use('/auth', authRoutes);

// ──────────────────────────────────────────────────────────
// Add more feature routes here as the app grows:
// router.use('/users', userRoutes);
// router.use('/products', productRoutes);
// ──────────────────────────────────────────────────────────

export default router;
