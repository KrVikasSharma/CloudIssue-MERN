import { beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const { model } = vi.hoisted(() => ({
  model: {
    create: vi.fn(),
    find: vi.fn(),
    countDocuments: vi.fn(),
    findById: vi.fn(),
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
    aggregate: vi.fn(),
  },
}));

vi.mock('../src/models/Issue.js', () => ({ default: model }));

import { createApp } from '../src/app.js';

function query(value) {
  return {
    sort: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    lean: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(value),
  };
}

const issue = {
  _id: '507f1f77bcf86cd799439011',
  title: 'Broken login',
  description: 'Login fails for valid users.',
  category: 'bug',
  priority: 'medium',
  status: 'open',
};

describe('issue API (mocked model operations; no MongoDB connection)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates an issue', async () => {
    model.create.mockResolvedValue(issue);

    const response = await request(createApp())
      .post('/api/issues')
      .send({
        title: issue.title,
        description: issue.description,
        category: issue.category,
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject(issue);
  });

  it('rejects missing required fields', async () => {
    const response = await request(createApp())
      .post('/api/issues')
      .send({ title: 'No description' });

    expect(response.status).toBe(400);
    expect(model.create).not.toHaveBeenCalled();
  });

  it.each([
    ['category', 'unknown'],
    ['status', 'blocked'],
    ['priority', 'urgent'],
  ])('rejects invalid %s values', async (field, value) => {
    const response = await request(createApp())
      .post('/api/issues')
      .send({
        title: issue.title,
        description: issue.description,
        category: issue.category,
        [field]: value,
      });

    expect(response.status).toBe(400);
    expect(model.create).not.toHaveBeenCalled();
  });

  it('rejects unknown body fields and MongoDB operators', async () => {
    const response = await request(createApp())
      .post('/api/issues')
      .send({
        title: issue.title,
        description: issue.description,
        category: issue.category,
        $where: 'true',
      });

    expect(response.status).toBe(400);
    expect(model.create).not.toHaveBeenCalled();
  });

  it('rejects invalid MongoDB IDs', async () => {
    const response = await request(createApp()).get('/api/issues/not-an-id');

    expect(response.status).toBe(400);
    expect(model.findById).not.toHaveBeenCalled();
  });

  it('retrieves an issue', async () => {
    model.findById.mockReturnValue(query(issue));

    const response = await request(createApp()).get(`/api/issues/${issue._id}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject(issue);
  });

  it('updates an issue with schema validation enabled', async () => {
    model.findByIdAndUpdate.mockReturnValue(query({ ...issue, status: 'resolved' }));

    const response = await request(createApp())
      .patch(`/api/issues/${issue._id}`)
      .send({ status: 'resolved' });

    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('resolved');
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      issue._id,
      { status: 'resolved' },
      expect.objectContaining({ runValidators: true, new: true }),
    );
  });

  it('deletes an issue', async () => {
    model.findByIdAndDelete.mockReturnValue(query(issue));

    const response = await request(createApp()).delete(
      `/api/issues/${issue._id}`,
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject(issue);
  });

  it.each(['get', 'patch', 'delete'])(
    'returns a safe not-found response for a missing issue on %s',
    async (method) => {
      const missing = query(null);
      if (method === 'get') model.findById.mockReturnValue(missing);
      if (method === 'patch') model.findByIdAndUpdate.mockReturnValue(missing);
      if (method === 'delete') model.findByIdAndDelete.mockReturnValue(missing);

      let req = request(createApp())[method](`/api/issues/${issue._id}`);
      if (method === 'patch') req = req.send({ status: 'resolved' });
      const response = await req;

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: { message: 'Issue not found' } });
    },
  );

  it('searches and filters with escaped search text', async () => {
    const results = query([issue]);
    model.find.mockReturnValue(results);
    model.countDocuments.mockReturnValue(query(1));

    const response = await request(createApp()).get(
      '/api/issues?q=a.b&category=bug&status=open&priority=medium',
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([issue]);
    const filter = model.find.mock.calls[0][0];
    expect(filter.category).toBe('bug');
    expect(filter.status).toBe('open');
    expect(filter.priority).toBe('medium');
    expect(filter.$or[0].title.source).toBe('a\\.b');
  });

  it('applies allowlisted sorting and bounded pagination', async () => {
    const results = query([issue]);
    model.find.mockReturnValue(results);
    model.countDocuments.mockReturnValue(query(21));

    const response = await request(createApp()).get(
      '/api/issues?sortBy=title&order=asc&page=2&limit=10',
    );

    expect(response.status).toBe(200);
    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 21,
      totalPages: 3,
    });
    expect(results.sort).toHaveBeenCalledWith({ title: 1 });
    expect(results.skip).toHaveBeenCalledWith(10);
    expect(results.limit).toHaveBeenCalledWith(10);
  });

  it.each([
    ['desc', -1],
    ['asc', 1],
  ])('sorts priority by severity in %sending order', async (order, direction) => {
    const sortedIssues = [
      { ...issue, priority: order === 'desc' ? 'critical' : 'low' },
    ];
    model.aggregate.mockReturnValue(query(sortedIssues));
    model.countDocuments.mockReturnValue(query(4));

    const response = await request(createApp()).get(
      `/api/issues?sortBy=priority&order=${order}&page=2&limit=2&status=open`,
    );

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(sortedIssues);
    expect(response.body.pagination).toMatchObject({
      page: 2,
      limit: 2,
      total: 4,
      totalPages: 2,
    });
    expect(model.aggregate).toHaveBeenCalledWith(
      expect.arrayContaining([
        { $match: { status: 'open' } },
        { $sort: { __prioritySortOrder: direction } },
        { $skip: 2 },
        { $limit: 2 },
      ]),
    );
    expect(model.countDocuments).toHaveBeenCalledWith({ status: 'open' });
  });

  it('accepts cleared optional reporter and assignee fields on update', async () => {
    model.findByIdAndUpdate.mockReturnValue(
      query({ ...issue, reporter: '', assignee: '' }),
    );

    const response = await request(createApp())
      .patch(`/api/issues/${issue._id}`)
      .send({ reporter: '', assignee: '' });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ reporter: '', assignee: '' });
    expect(model.findByIdAndUpdate).toHaveBeenCalledWith(
      issue._id,
      { reporter: '', assignee: '' },
      expect.objectContaining({ runValidators: true }),
    );
  });

  it('rejects unsafe and unknown query parameters', async () => {
    const response = await request(createApp()).get(
      '/api/issues?%24where=true',
    );

    expect(response.status).toBe(400);
    expect(model.find).not.toHaveBeenCalled();
  });
});
