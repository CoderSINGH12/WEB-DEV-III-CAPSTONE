const {
  User,
  Skill,
  ExchangeRequest,
  Session,
  CreditTransaction,
  Report,
  SkillCategory,
} = require('../models');

const getPublicPlatformStats = async () => {
  const [userCount, activeSkillCount, completedSessions, successfulExchanges, categoryStats] =
    await Promise.all([
      User.countDocuments({ role: 'user', status: 'active' }),
      Skill.countDocuments({ isActive: true }),
      Session.countDocuments({ status: 'Completed' }),
      ExchangeRequest.countDocuments({ status: { $in: ['Accepted', 'Completed'] } }),
      Skill.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$categoryName', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
        { $project: { _id: 0, category: '$_id', count: 1 } },
      ]),
    ]);

  return {
    totalLearners: userCount,
    totalSkills: activeSkillCount,
    completedSessions,
    successfulExchanges,
    topCategories: categoryStats,
  };
};

const getAdminAnalytics = async () => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [
    totalUsers,
    activeUsers,
    suspendedUsers,
    totalSkills,
    flaggedSkills,
    totalRequests,
    successfulExchanges,
    sessionStatsAgg,
    openReports,
    registrationTrends,
    weeklyExchangeActivity,
    popularSkills,
    topCategories,
    creditSummary,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'user', status: 'active' }),
    User.countDocuments({ role: 'user', status: 'suspended' }),
    Skill.countDocuments(),
    Skill.countDocuments({ isFlagged: true }),
    ExchangeRequest.countDocuments(),
    ExchangeRequest.countDocuments({ status: { $in: ['Accepted', 'Completed'] } }),
    Session.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]),
    Report.countDocuments({ status: { $in: ['Open', 'Under Review'] } }),
    User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo }, role: 'user' } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          users: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          _id: 0,
          label: {
            $concat: [
              { $toString: '$_id.year' },
              '-',
              {
                $cond: [
                  { $lt: ['$_id.month', 10] },
                  { $concat: ['0', { $toString: '$_id.month' }] },
                  { $toString: '$_id.month' },
                ],
              },
            ],
          },
          users: 1,
        },
      },
    ]),
    ExchangeRequest.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          requests: { $sum: 1 },
          accepted: {
            $sum: {
              $cond: [{ $in: ['$status', ['Accepted', 'Completed']] }, 1, 0],
            },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: '$_id', requests: 1, accepted: 1 } },
    ]),
    Skill.aggregate([
      { $match: { isActive: true } },
      { $sort: { viewsCount: -1 } },
      { $limit: 6 },
      {
        $project: {
          _id: 0,
          title: 1,
          category: '$categoryName',
          views: '$viewsCount',
        },
      },
    ]),
    Skill.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$categoryName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
      { $project: { _id: 0, category: '$_id', count: 1 } },
    ]),
    CreditTransaction.aggregate([
      {
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $project: { _id: 0, type: '$_id', totalAmount: 1, count: 1 } },
    ]),
  ]);

  const sessionMap = Object.fromEntries(sessionStatsAgg.map((s) => [s._id, s.count]));
  const totalSessions = Object.values(sessionMap).reduce((a, b) => a + b, 0);
  const completedSessions = sessionMap.Completed || 0;
  const completionRate = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  const totalCategories = await SkillCategory.countDocuments({ isActive: true });

  return {
    cards: {
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalSkills,
      flaggedSkills,
      totalCategories,
      totalRequests,
      successfulExchanges,
      totalSessions,
      completedSessions,
      completionRate,
      openReports,
    },
    charts: {
      registrationTrends,
      weeklyExchangeActivity,
      popularSkills,
      topCategories,
      sessionBreakdown: [
        { status: 'Scheduled', count: sessionMap.Scheduled || 0 },
        { status: 'Rescheduled', count: sessionMap.Rescheduled || 0 },
        { status: 'Completed', count: sessionMap.Completed || 0 },
        { status: 'Cancelled', count: sessionMap.Cancelled || 0 },
      ],
      creditSummary,
    },
  };
};

module.exports = {
  getPublicPlatformStats,
  getAdminAnalytics,
};
