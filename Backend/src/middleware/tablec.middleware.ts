import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

/** async wrapper */
export const asyncHandler =
  (fn: Function) => (req: Request, res: Response, next: NextFunction) =>
    Promise.resolve(fn(req, res, next)).catch(next);

/** helpers */
const normalizeName = (v: string) => v.trim().replace(/\s+/g, " ");

function isNumber(val: any) {
  return typeof val === "number" && !Number.isNaN(val);
}

function isValidStatus(status: any): status is "available" | "unavailable" {
  return status === "available" || status === "unavailable";
}

/** Create validation (POST) */
export const validateCreateTableC: RequestHandler = (req, res, next) => {
  const { name, quantity, capacity, price, status, showToCustomer } = req.body;

  if (!name || typeof name !== "string" || !normalizeName(name)) {
    return res.status(400).json({
      success: false,
      message: "name is required",
    });
  }

  const q = Number(quantity);
  if (!Number.isInteger(q) || q < 1) {
    return res.status(400).json({
      success: false,
      message: "quantity must be at least 1",
    });
  }

  const c = Number(capacity);
  if (!Number.isInteger(c) || c < 1) {
    return res.status(400).json({
      success: false,
      message: "capacity must be at least 1",
    });
  }

  let p: number | undefined = undefined;
  if (price !== undefined) {
    const parsed = Number(price);
    if (!isNumber(parsed) || parsed < 0) {
      return res.status(400).json({
        success: false,
        message: "price must be >= 0",
      });
    }
    p = parsed;
  }

  if (status !== undefined && !isValidStatus(status)) {
    return res.status(400).json({
      success: false,
      message: "status must be either available or unavailable",
    });
  }

  req.body = {
    name: normalizeName(name),
    quantity: q,
    capacity: c,
    ...(p !== undefined ? { price: p } : {}),
    status: status !== undefined ? status : "available",
    showToCustomer:
      showToCustomer !== undefined ? Boolean(showToCustomer) : true,
  };

  next();
};

/** Update validation (PUT) */
export const validateUpdateTableC: RequestHandler = (req, res, next) => {
  const { name, quantity, capacity, price, status, showToCustomer } = req.body;

  if (!name || typeof name !== "string" || !normalizeName(name)) {
    return res.status(400).json({
      success: false,
      message: "name is required",
    });
  }

  const q = Number(quantity);
  if (!Number.isInteger(q) || q < 1) {
    return res.status(400).json({
      success: false,
      message: "quantity must be at least 1",
    });
  }

  const c = Number(capacity);
  if (!Number.isInteger(c) || c < 1) {
    return res.status(400).json({
      success: false,
      message: "capacity must be at least 1",
    });
  }

  let p: number | undefined = undefined;
  if (price !== undefined) {
    const parsed = Number(price);
    if (!isNumber(parsed) || parsed < 0) {
      return res.status(400).json({
        success: false,
        message: "price must be >= 0",
      });
    }
    p = parsed;
  }

  if (status !== undefined && !isValidStatus(status)) {
    return res.status(400).json({
      success: false,
      message: "status must be either available or unavailable",
    });
  }

  req.body = {
    name: normalizeName(name),
    quantity: q,
    capacity: c,
    ...(p !== undefined ? { price: p } : {}),
    status: status !== undefined ? status : "available",
    showToCustomer:
      showToCustomer !== undefined ? Boolean(showToCustomer) : true,
  };

  next();
};

/** Patch validation (PATCH) */
export const validatePatchTableC: RequestHandler = (req, res, next) => {
  const { status, showToCustomer, price, capacity } = req.body;

  const patch: any = {};

  if (status !== undefined) {
    if (!isValidStatus(status)) {
      return res.status(400).json({
        success: false,
        message: "status must be either available or unavailable",
      });
    }
    patch.status = status;
  }

  if (showToCustomer !== undefined) {
    patch.showToCustomer = Boolean(showToCustomer);
  }

  if (price !== undefined) {
    const p = Number(price);
    if (!isNumber(p) || p < 0) {
      return res.status(400).json({
        success: false,
        message: "price must be >= 0",
      });
    }
    patch.price = p;
  }

  if (capacity !== undefined) {
    const c = Number(capacity);
    if (!Number.isInteger(c) || c < 1) {
      return res.status(400).json({
        success: false,
        message: "capacity must be at least 1",
      });
    }
    patch.capacity = c;
  }

  if (Object.keys(patch).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Nothing to update. Send status/showToCustomer/price/capacity",
    });
  }

  req.body = patch;
  next();
};