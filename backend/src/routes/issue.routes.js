import { Router } from 'express';
import * as issueController from '../controllers/issue.controller.js';
import {
  validateCreateIssue,
  validateIssueId,
  validateIssueList,
  validateUpdateIssue,
} from '../middleware/validation.middleware.js';

const router = Router();

router
  .route('/')
  .post(validateCreateIssue, issueController.create)
  .get(validateIssueList, issueController.list);

router
  .route('/:id')
  .get(validateIssueId, issueController.get)
  .patch(validateIssueId, validateUpdateIssue, issueController.update)
  .delete(validateIssueId, issueController.remove);

export default router;
