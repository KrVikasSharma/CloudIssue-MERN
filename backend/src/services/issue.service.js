import Issue from '../models/Issue.js';

const sortableFields = new Set([
  'createdAt',
  'updatedAt',
  'title',
  'priority',
  'status',
]);

export function escapeSearchTerm(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function issueNotFound() {
  const error = new Error('Issue not found');
  error.statusCode = 404;
  error.code = 'ISSUE_NOT_FOUND';
  return error;
}

export async function createIssue(data) {
  return Issue.create(data);
}

export async function listIssues(options) {
  const {
    q,
    category,
    status,
    priority,
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 20,
  } = options;
  const filter = {};

  if (category) filter.category = category;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (q) {
    const expression = new RegExp(escapeSearchTerm(q), 'i');
    filter.$or = [{ title: expression }, { description: expression }];
  }

  const safeSortBy = sortableFields.has(sortBy) ? sortBy : 'createdAt';
  const skip = (page - 1) * limit;
  const [issues, total] = await Promise.all([
    safeSortBy === 'priority'
      ? Issue.aggregate([
          { $match: filter },
          {
            $addFields: {
              __prioritySortOrder: {
                $switch: {
                  branches: [
                    { case: { $eq: ['$priority', 'critical'] }, then: 4 },
                    { case: { $eq: ['$priority', 'high'] }, then: 3 },
                    { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                    { case: { $eq: ['$priority', 'low'] }, then: 1 },
                  ],
                  default: 0,
                },
              },
            },
          },
          { $sort: { __prioritySortOrder: order === 'asc' ? 1 : -1 } },
          { $skip: skip },
          { $limit: limit },
          { $project: { __prioritySortOrder: 0 } },
        ]).exec()
      : Issue.find(filter)
          .sort({ [safeSortBy]: order === 'asc' ? 1 : -1 })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
    Issue.countDocuments(filter).exec(),
  ]);

  return {
    data: issues,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getIssue(id) {
  const issue = await Issue.findById(id).lean().exec();
  if (!issue) throw issueNotFound();
  return issue;
}

export async function updateIssue(id, data) {
  const issue = await Issue.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
    context: 'query',
  })
    .lean()
    .exec();
  if (!issue) throw issueNotFound();
  return issue;
}

export async function deleteIssue(id) {
  const issue = await Issue.findByIdAndDelete(id).lean().exec();
  if (!issue) throw issueNotFound();
  return issue;
}
