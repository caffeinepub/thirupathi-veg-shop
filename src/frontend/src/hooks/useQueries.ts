import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";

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

type BackendActor = {
  placeOrder(
    name: string,
    phone: string,
    address: string,
    items: OrderItem[],
    totalPrice: number,
  ): Promise<bigint>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: bigint, status: OrderStatus): Promise<boolean>;
  getOrderCount(): Promise<bigint>;
};

export function useBackendActor() {
  const { actor, isFetching } = useActor();
  return { actor: actor as BackendActor | null, isFetching };
}

export function useGetAllOrders() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Order[]>({
    queryKey: ["orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateOrderStatus() {
  const { actor } = useBackendActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: bigint;
      status: OrderStatus;
    }) => {
      if (!actor) throw new Error("No actor available");
      return actor.updateOrderStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
