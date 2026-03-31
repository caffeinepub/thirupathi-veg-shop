import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;

export type OrderStatus =
  | { Pending: null }
  | { Processing: null }
  | { Delivered: null }
  | { Cancelled: null };

export interface OrderItem {
  name: string;
  quantity: bigint;
  price: number;
}

export interface Order {
  id: bigint;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  totalPrice: number;
  orderDate: bigint;
  status: OrderStatus;
}

export interface backendInterface {
  placeOrder(
    customerName: string,
    customerPhone: string,
    customerAddress: string,
    items: OrderItem[],
    totalPrice: number
  ): Promise<bigint>;
  getAllOrders(): Promise<Order[]>;
  getOrder(id: bigint): Promise<[] | [Order]>;
  updateOrderStatus(id: bigint, newStatus: OrderStatus): Promise<boolean>;
  getOrderCount(): Promise<bigint>;
}
