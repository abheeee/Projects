import { Router } from "express";
import { tablecController } from "../controller/tablec.controller";
import {
  asyncHandler,
  validateCreateTableC,
  validateUpdateTableC,
  validatePatchTableC,
} from "../middleware/tablec.middleware";

const router = Router();

// Base: /api/table-types

router.get("/", asyncHandler(tablecController.list));

router.post("/", validateCreateTableC, asyncHandler(tablecController.create));

router.put("/:id", validateUpdateTableC, asyncHandler(tablecController.update));

router.patch("/:id", validatePatchTableC, asyncHandler(tablecController.patch));

router.delete("/:id", asyncHandler(tablecController.remove));

export default router;