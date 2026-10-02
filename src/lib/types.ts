export type Role = "parent" | "kid";

export interface UserDoc {
  name: string;
  role: Role;
  passwordHash?: string; // parent only
  pinHash?: string; // kid only
}

export interface User {
  id: string;
  name: string;
  role: Role;
}

export type TaskType = "recurring" | "oneoff";

export interface TaskDoc {
  title: string;
  points: number;
  createdBy: string; // user id
  createdByRole: Role;
  type: TaskType;
  daysOfWeek?: number[]; // 0 (Sun) - 6 (Sat), recurring only
  date?: string; // YYYY-MM-DD, oneoff only
  active: boolean;
  createdAt: string;
  custodyParentId?: string; // if set, task only applies during this parent's custody block
}

export interface Task extends TaskDoc {
  id: string;
}

export interface CompletionDoc {
  taskId: string;
  date: string; // YYYY-MM-DD
  points: number;
  title: string;
  completedAt: string;
}

export interface Completion extends CompletionDoc {
  id: string;
}

export interface DayTask {
  id: string;
  title: string;
  points: number;
  type: TaskType;
  createdByRole: Role;
  completed: boolean;
  completionId?: string;
  completedAt?: string;
}

export interface RewardDoc {
  title: string;
  pointsCost: number;
  active: boolean;
  createdAt: string;
}

export interface Reward extends RewardDoc {
  id: string;
}

export interface RedemptionDoc {
  rewardId: string;
  title: string;
  pointsCost: number;
  redeemedAt: string;
}

export interface Redemption extends RedemptionDoc {
  id: string;
}

export interface DaySummary {
  date: string;
  scheduled: number;
  completed: number;
}
