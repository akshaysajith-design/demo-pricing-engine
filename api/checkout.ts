import {
  calculateCheckout,
  CouponError,
  TAX_RULES,
  type CheckoutInput,
  type RegionCode,
} from "../src/index.js";

const VALID_REGIONS = new Set<string>(Object.keys(TAX_RULES));

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      "cache-control": "no-store",
    },
  });
}

export function GET(): Response {
  return json({
    ok: true,
    service: "checkout-pricing-engine",
    regions: Array.from(VALID_REGIONS),
  });
}

export async function POST(request: Request): Promise<Response> {
  let payload: Partial<CheckoutInput>;
  try {
    payload = (await request.json()) as Partial<CheckoutInput>;
  } catch {
    return json({ ok: false, error: "Invalid JSON request body." }, 400);
  }

  if (!Array.isArray(payload.items)) {
    return json({ ok: false, error: "Field 'items' must be an array." }, 400);
  }

  const region = payload.region;
  if (typeof region !== "string" || !VALID_REGIONS.has(region)) {
    return json(
      {
        ok: false,
        error: `Unsupported region '${String(region)}'. Expected one of: ${Array.from(VALID_REGIONS).join(", ")}.`,
      },
      400,
    );
  }

  try {
    const quote = calculateCheckout({
      items: payload.items,
      coupons: Array.isArray(payload.coupons) ? payload.coupons : [],
      region: region as RegionCode,
      shippingCents:
        typeof payload.shippingCents === "number" ? payload.shippingCents : 0,
    });

    return json({ ok: true, quote }, 200);
  } catch (error) {
    if (error instanceof CouponError) {
      return json(
        {
          ok: false,
          errorType: "CouponError",
          code: error.code,
          error: error.message,
        },
        400,
      );
    }
    if (error instanceof RangeError) {
      return json(
        {
          ok: false,
          errorType: "RangeError",
          error: error.message,
        },
        400,
      );
    }
    return json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Unexpected pricing error.",
      },
      500,
    );
  }
}
