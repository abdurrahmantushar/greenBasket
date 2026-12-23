
import { api } from "@/lib/axios";

export type AddressLabel = "home" | "office" | "other";

export interface Address {
  _id: string;
  userId: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  label: AddressLabel;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressInput {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  label?: AddressLabel;
}

export const addressService = {
  getAllAddresses: async (): Promise<Address[]> => {
    const { data } = await api.get("/addresses");
    return data.data;
  },

  getAddressById: async (id: string): Promise<Address> => {
    const { data } = await api.get(`/addresses/${id}`);
    return data.data;
  },

  createAddress: async (payload: AddressInput): Promise<Address> => {
    const { data } = await api.post("/addresses", payload);
    return data.data;
  },

  updateAddress: async (
    id: string,
    payload: Partial<AddressInput>,
  ): Promise<Address> => {
    const { data } = await api.patch(`/addresses/${id}`, payload);
    return data.data;
  },

  setDefaultAddress: async (id: string): Promise<Address> => {
    const { data } = await api.patch(`/addresses/${id}/default`);
    return data.data;
  },

  deleteAddress: async (id: string): Promise<Address> => {
    const { data } = await api.delete(`/addresses/${id}`);
    return data.data;
  },
};
