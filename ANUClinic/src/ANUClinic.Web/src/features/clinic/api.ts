import { api } from "@/lib/api";
import type { ClinicInfo } from "./types";

export const getClinicInfo = () => api<ClinicInfo>("/clinic");
