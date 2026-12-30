export const POS_PATH = "/admin/pos";

export interface PosBranchConfig {
  endpoint: string;
  autoSync: boolean;
  mode?: "api" | "webhook" | "file";
  externalBranchId?: string;
  authType?: "api_key" | "oauth" | "none";
  webhook?: string;
}

export function defaultPosEndpoint(branchCode: string): string {
  return `https://pos-sync.alomran-pharmacy.eg/v1/${branchCode.toLowerCase()}`;
}
