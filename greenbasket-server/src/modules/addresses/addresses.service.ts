
import mongoose from "mongoose";

import { ApiError } from "../../utils/ApiError.js";
import { Address } from "./address.model.js";

type CreateAddressInput = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  label?: "home" | "office" | "other";
};

type UpdateAddressInput = Partial<CreateAddressInput>;

export const addressService = {
  createAddress: async (userId: string, input: CreateAddressInput) => {
    const isFirstAddress = !(await Address.exists({ userId }));

    const address = await Address.create({
      ...input,
      userId,
      isDefault: isFirstAddress,
    });

    return address;
  },

  getAllAddresses: async (userId: string) => {
    return Address.find({ userId }).sort({
      isDefault: -1,
      createdAt: -1,
    });
  },

  getAddressById: async (userId: string, addressId: string) => {
    if (!mongoose.isValidObjectId(addressId)) {
      throw new ApiError(400, "Invalid address ID");
    }

    const address = await Address.findOne({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new ApiError(404, "Address not found");
    }

    return address;
  },

  updateAddress: async (
    userId: string,
    addressId: string,
    input: UpdateAddressInput,
  ) => {
    if (!mongoose.isValidObjectId(addressId)) {
      throw new ApiError(400, "Invalid address ID");
    }

    const address = await Address.findOneAndUpdate(
      {
        _id: addressId,
        userId,
      },
      {
        $set: input,
      },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!address) {
      throw new ApiError(404, "Address not found");
    }

    return address;
  },

  setDefaultAddress: async (userId: string, addressId: string) => {
    if (!mongoose.isValidObjectId(addressId)) {
      throw new ApiError(400, "Invalid address ID");
    }

    const address = await Address.findOne({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new ApiError(404, "Address not found");
    }

    await Address.updateMany(
      { userId, isDefault: true },
      { $set: { isDefault: false } },
    );

    address.isDefault = true;
    await address.save();

    return address;
  },

  deleteAddress: async (userId: string, addressId: string) => {
    if (!mongoose.isValidObjectId(addressId)) {
      throw new ApiError(400, "Invalid address ID");
    }

    const address = await Address.findOneAndDelete({
      _id: addressId,
      userId,
    });

    if (!address) {
      throw new ApiError(404, "Address not found");
    }

    if (address.isDefault) {
      const nextAddress = await Address.findOne({ userId }).sort({
        createdAt: -1,
      });

      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    return address;
  },
};
