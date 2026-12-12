import Issue from '../models/Issue.js';

const categories = ['bug', 'security', 'infrastructure', 'performance'];
const priorities = ['low', 'medium', 'high', 'critical'];

function countsByKey(rows, key, values) {
  const counts = Object.fromEntries(values.map((value) => [value, 0]));
  for (const row of rows) {
    if (Object.hasOwn(counts, row._id)) {
      counts[row._id] = row.count;
    }
  }
  return counts;
}

export async function getDashboardStats() {
  const [result = {}] = await Issue.aggregate([
    {
      $facet: {
        total: [{ $count: 'count' }],
        statuses: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        categories: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
        priorities: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
        recentIssues: [{ $sort: { createdAt: -1 } }, { $limit: 5 }],
      },
    },
  ]).exec();
  const statusCounts = countsByKey(result.statuses || [], '_id', [
    'open',
    'in_progress',
    'resolved',
  ]);
  const priorityCounts = countsByKey(
    result.priorities || [],
    '_id',
    priorities,
  );

  return {
    total: result.total?.[0]?.count || 0,
    open: statusCounts.open,
    inProgress: statusCounts.in_progress,
    resolved: statusCounts.resolved,
    critical: priorityCounts.critical,
    byCategory: countsByKey(result.categories || [], '_id', categories),
    byPriority: priorityCounts,
    recentIssues: result.recentIssues || [],
  };
}
