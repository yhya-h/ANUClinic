import { api } from "@/lib/api";
import type { Dashboard } from "./types";

export const getDashboard = () => api<Dashboard>("/dashboard");
