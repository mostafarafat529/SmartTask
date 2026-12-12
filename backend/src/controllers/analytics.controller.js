import * as analyticsService from '../services/analytics.service.js'

export async function getAnalyticsOverview(req, res, next) {
  try {
    // The authenticated user is attached by the auth middleware (req.user._id).
    const data = await analyticsService.getOverview(req.user._id)

    res.status(200).json({
      success: true,
      message: 'Analytics retrieved successfully',
      data,
    })
  } catch (error) {
    next(error)
  }
}
