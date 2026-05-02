import { isValidObjectId } from "mongoose";
import { TableCModel } from "../models/tablec.model";

export const tablecService = {
  async list() {
    return TableCModel.find().sort({ createdAt: -1 });
  },

  async create(payload: any) {
    const exists = await TableCModel.findOne({
      name: new RegExp(`^${payload.name}$`, "i"),
    });

    if (exists) {
      const err: any = new Error("Table type already exists");
      err.status = 409;
      throw err;
    }

    return TableCModel.create(payload);
  },

  async update(id: string, payload: any) {
    if (!isValidObjectId(id)) {
      const err: any = new Error("Invalid id");
      err.status = 400;
      throw err;
    }

    if (payload?.name) {
      const dup = await TableCModel.findOne({
        _id: { $ne: id },
        name: new RegExp(`^${payload.name}$`, "i"),
      });

      if (dup) {
        const err: any = new Error("Another table type already has this name");
        err.status = 409;
        throw err;
      }
    }

    const updated = await TableCModel.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      const err: any = new Error("Table type not found");
      err.status = 404;
      throw err;
    }

    return updated;
  },

  async patch(id: string, payload: any) {
    return this.update(id, payload);
  },

  async remove(id: string) {
    if (!isValidObjectId(id)) {
      const err: any = new Error("Invalid id");
      err.status = 400;
      throw err;
    }

    const deleted = await TableCModel.findByIdAndDelete(id);

    if (!deleted) {
      const err: any = new Error("Table type not found");
      err.status = 404;
      throw err;
    }

    return deleted;
  },
};