import mongoose from 'mongoose'

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'User ID is required'],
      ref: 'User',
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters long'],
      maxlength: [100, 'Title must be at most 100 characters long'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description must be at most 500 characters long'],
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority must be one of: low, medium, high',
      },
      default: 'medium',
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'in-progress', 'completed'],
        message: 'Status must be one of: pending, in-progress, completed',
      },
      default: 'pending',
    },
    dueDate: {
      type: Date,
    },
    estimatedMinutes: {
      type: Number,
      min: [1, 'Estimated minutes must be at least 1'],
    },
  },
  { timestamps: true },
)

// Reuse the compiled model to avoid OverwriteModelError during hot reloads.
const Task = mongoose.models.Task || mongoose.model('Task', taskSchema)

export default Task
