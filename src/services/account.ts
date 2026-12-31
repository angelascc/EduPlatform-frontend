import { getAllPages } from "./api.ts";
import type { Subscription, Purchase } from "../lib/learning.ts";

export type Payment = {
  id: number;
  provider: string;
  amount: string;
  status: string;
  paidAt: string | null;
  createdAt: string;
};
type Order = Purchase & { createdAt: string; payments?: Payment[] };

type Certificate = {
  id: number;
  course: { title: string };
  certificateCode: string;
};
type Notification = {
  id: number;
  type: string;
  createdAt: string;
  readAt: string | null;
};
export const accountRecords = {
  purchases: (signal: AbortSignal) => getAllPages<Order>("purchases", signal),
  subscriptions: (signal: AbortSignal) =>
    getAllPages<Subscription>("subscriptions", signal),
  certificates: (signal: AbortSignal) =>
    getAllPages<Certificate>("certificates", signal),
  notifications: (signal: AbortSignal) =>
    getAllPages<Notification>("notifications", signal),
};
