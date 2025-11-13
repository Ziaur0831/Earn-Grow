export enum Role {
  USER = 'user',
  ADMIN = 'admin',
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // For simulation, not for production
  balance: number;
  referralCode: string;
  referredBy?: string;
  joinDate: Date;
}

export enum TaskStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

export enum TaskCategory {
  WATCH_VIDEO = 'Watch Video',
  SHORTLINK = 'Shortlink',
  APPS_INSTALL = 'Apps Install',
  JOB = 'Job',
}

export interface Task {
  id: string;
  creatorId: string; // 'admin' or user id
  title: string;
  description: string;
  link: string;
  reward: number;
  status: TaskStatus;
  category: TaskCategory;
  budget?: number; // Total amount user is willing to spend
  completions?: number; // How many people have completed it
}

export enum SubmissionStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface Submission {
  id: string;
  userId: string;
  taskId: string;
  screenshot: string; // base64 encoded image
  status: SubmissionStatus;
  submittedAt: Date;
}

export enum WithdrawalMethod {
  USDT = 'USDT',
  PAYPAL = 'PayPal',
  PAYEER = 'Payeer',
}

export interface WithdrawalRequest {
  id:string;
  userId: string;
  amount: number;
  method: WithdrawalMethod;
  accountDetails: string;
  requestedAt: Date;
  status: 'pending' | 'completed';
}

export const DAILY_TASK_LIMITS: Record<TaskCategory, number> = {
  [TaskCategory.JOB]: 10,
  [TaskCategory.WATCH_VIDEO]: 20,
  [TaskCategory.APPS_INSTALL]: 5,
  [TaskCategory.SHORTLINK]: 15,
};

export const TASK_LIMIT_RESET_HOURS = 3;