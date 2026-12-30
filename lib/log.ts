import pino from "pino";
const logger = pino();
export async function logged(
  req: Request,
  work: (id: string) => Promise<Response>,
) {
  const correlationId =
    req.headers.get("x-correlation-id") || crypto.randomUUID();
  const log = logger.child({
    correlationId,
    method: req.method,
    path: new URL(req.url).pathname,
  });
  log.info("request started");
  let response: Response;
  try {
    response = await work(correlationId);
  } catch {
    response = Response.json(
      { message: "The campus API is unavailable. Try again shortly." },
      { status: 503 },
    );
  }
  log.info({ status: response.status }, "request completed");
  return response;
}
