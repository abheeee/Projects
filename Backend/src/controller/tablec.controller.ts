import type { Request, Response } from "express";
import { tablecService } from "../service/tablec.service";

export const tablecController = {
  async list(req: Request, res: Response) {
    const data = await tablecService.list();
    return res.status(200).json({ success: true, data });
  },

  async create(req: Request, res: Response) {
    const created = await tablecService.create(req.body);
    return res.status(201).json({
      success: true,
      message: "Created",
      data: created,
    });
  },

  async update(req: Request<{ id: string }>, res: Response) {
    const updated = await tablecService.update(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Updated",
      data: updated,
    });
  },

  async patch(req: Request<{ id: string }>, res: Response) {
    const updated = await tablecService.patch(req.params.id, req.body);
    return res.status(200).json({
      success: true,
      message: "Updated",
      data: updated,
    });
  },

  async remove(req: Request<{ id: string }>, res: Response) {
    const deleted = await tablecService.remove(req.params.id);
    return res.status(200).json({
      success: true,
      message: "Deleted",
      data: deleted,
    });
  },
};