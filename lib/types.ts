export type ContainerStatus = "in_transit" | "at_berth" | "in_yard" | "held" | "released" | "delivered";
export type HoldReason = "customs" | "damage" | "documents" | "temperature" | "security";

export const CONTAINER_STATUS: Record<ContainerStatus, string> = {
  in_transit: "In transit",
  at_berth: "At berth",
  in_yard: "In yard",
  held: "Held",
  released: "Released",
  delivered: "Delivered",
};

export const HOLD_REASON: Record<HoldReason, string> = {
  customs: "Customs",
  damage: "Damage",
  documents: "Documents",
  temperature: "Temperature",
  security: "Security",
};

export interface PortCall {
  code: string;
  name: string;
  arrive: string;
  depart: string;
  berth: string;
  status: "done" | "alongside" | "expected";
}

export interface Voyage {
  id: string;
  ref: string;
  vessel: string;
  imo: string;
  carrier: string;
  service: string;
  calls: PortCall[];
}

export interface Container {
  id: string;
  code: string;
  iso: string;
  kind: string;
  seal: string;
  tareKg: number;
  payloadKg: number;
  grossKg: number;
  status: ContainerStatus;
  previousStatus?: ContainerStatus;
  voyageId: string | null;
  pol: string;
  pod: string;
  tempSetC: number | null;
  tempNowC: number | null;
  humidityPct: number | null;
  lastInspection: string;
  condition: "A" | "B" | "C";
  consignee: string;
  commodity: string;
  valueUsd: number;
  events: { at: string; label: string; note: string; by: string }[];
}

export interface Hold {
  id: string;
  containerId: string;
  containerCode: string;
  reason: HoldReason;
  openedAt: string;
  openedBy: string;
  status: "open" | "cleared";
  clearedAt?: string;
  note: string;
}

export interface Port {
  code: string;
  name: string;
  country: string;
  berths: number;
  teuYear: number;
  timezone: string;
}
