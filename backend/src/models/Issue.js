import mongoose from 'mongoose';

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ['bug', 'security', 'infrastructure', 'performance'],
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'resolved'],
      default: 'open',
    },
    reporter: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: 100,
    },
  },
  { timestamps: true, strict: 'throw' },
);

issueSchema.index({ category: 1 });
issueSchema.index({ status: 1 });
issueSchema.index({ priority: 1 });
issueSchema.index({ createdAt: -1 });
issueSchema.index({ status: 1, priority: 1, createdAt: -1 });

const Issue =
  mongoose.models.Issue || mongoose.model('Issue', issueSchema);

export default Issue;
