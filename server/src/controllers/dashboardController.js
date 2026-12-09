import { getUserDashboardSummary } from '../services/dashboardService.js';
import { asyncHandler } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * GET /api/v1/dashboard/summary
 * Returns authenticated user's dashboard summary metrics, distributions, alerts preview, and recent activity.
 */
export const getDashboardSummary = asyncHandler(async (req, res) => {
  const dashboardData = await getUserDashboardSummary(req.user.id);

  return sendSuccess(res, {
    statusCode: 200,
    message: 'Dashboard summary retrieved successfully',
    data: dashboardData,
  });
});
