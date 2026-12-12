import {
  createIssue,
  deleteIssue,
  getIssue,
  listIssues,
  updateIssue,
} from '../services/issue.service.js';

function handle(action) {
  return async (req, res, next) => {
    try {
      await action(req, res);
    } catch (error) {
      next(error);
    }
  };
}

export const create = handle(async (req, res) => {
  const issue = await createIssue(req.body);
  res.status(201).json({ data: issue });
});

export const list = handle(async (req, res) => {
  const page = Number.parseInt(req.query.page || '1', 10);
  const limit = Number.parseInt(req.query.limit || '20', 10);
  const result = await listIssues({
    ...req.query,
    page,
    limit,
  });
  res.status(200).json(result);
});

export const get = handle(async (req, res) => {
  const issue = await getIssue(req.params.id);
  res.status(200).json({ data: issue });
});

export const update = handle(async (req, res) => {
  const issue = await updateIssue(req.params.id, req.body);
  res.status(200).json({ data: issue });
});

export const remove = handle(async (req, res) => {
  const issue = await deleteIssue(req.params.id);
  res.status(200).json({ data: issue });
});
