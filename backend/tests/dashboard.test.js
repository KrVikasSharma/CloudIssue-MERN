import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const { aggregate } = vi.hoisted(() => ({
  aggregate: vi.fn(),
}));

vi.mock('../src/models/Issue.js', () => ({
  default: { aggregate },
}));

import { createApp } from '../src/app.js';

describe('dashboard stats (mocked aggregation; no MongoDB connection)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns totals, group counts and five recent issues', async () => {
    const recentIssues = [{ title: 'Newest issue' }];
    aggregate.mockReturnValue({
      exec: vi.fn().mockResolvedValue([
        {
          total: [{ count: 7 }],
          statuses: [
            { _id: 'open', count: 2 },
            { _id: 'in_progress', count: 3 },
            { _id: 'resolved', count: 2 },
          ],
          categories: [
            { _id: 'bug', count: 4 },
            { _id: 'security', count: 1 },
          ],
          priorities: [
            { _id: 'critical', count: 2 },
            { _id: 'medium', count: 5 },
          ],
          recentIssues,
        },
      ]),
    });

    const response = await request(createApp()).get('/api/dashboard/stats');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      total: 7,
      open: 2,
      inProgress: 3,
      resolved: 2,
      critical: 2,
      byCategory: {
        bug: 4,
        security: 1,
        infrastructure: 0,
        performance: 0,
      },
      byPriority: { low: 0, medium: 5, high: 0, critical: 2 },
      recentIssues,
    });
    expect(aggregate).toHaveBeenCalledWith([
      {
        $facet: {
          total: [{ $count: 'count' }],
          statuses: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          categories: [{ $group: { _id: '$category', count: { $sum: 1 } } }],
          priorities: [{ $group: { _id: '$priority', count: { $sum: 1 } } }],
          recentIssues: [{ $sort: { createdAt: -1 } }, { $limit: 5 }],
        },
      },
    ]);
  });

  it('returns zeros and no recent issues for an empty database', async () => {
    aggregate.mockReturnValue({
      exec: vi.fn().mockResolvedValue([
        {
          total: [],
          statuses: [],
          categories: [],
          priorities: [],
          recentIssues: [],
        },
      ]),
    });

    const response = await request(createApp()).get('/api/dashboard/stats');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual({
      total: 0,
      open: 0,
      inProgress: 0,
      resolved: 0,
      critical: 0,
      byCategory: {
        bug: 0,
        security: 0,
        infrastructure: 0,
        performance: 0,
      },
      byPriority: { low: 0, medium: 0, high: 0, critical: 0 },
      recentIssues: [],
    });
  });
});
