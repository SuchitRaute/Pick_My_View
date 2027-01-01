import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Response } from "express";

function responseStatus(error: unknown) {
  if (error instanceof HttpException) return error.getStatus();
  if (error instanceof Error && "type" in error) {
    if (error.type === "entity.too.large") return 413;
    if (error.type === "entity.parse.failed") return 400;
    if (
      error.type === "encoding.unsupported" ||
      error.type === "charset.unsupported"
    )
      return 415;
  }
  return 503;
}

const detail: Record<number, [string, string]> = {
  400: ["INVALID_REQUEST", "Check the request fields."],
  401: ["SIGN_IN_REQUIRED", "Sign in to continue."],
  403: ["ACCESS_DENIED", "You cannot perform this action."],
  404: ["NOT_FOUND", "The requested item is unavailable."],
  409: ["CONFLICT", "Refresh the item and confirm the current version."],
  410: ["WITHDRAWN", "The item is no longer eligible."],
  413: ["TOO_LARGE", "The request is too large."],
  415: ["UNSUPPORTED_MEDIA", "Use uncompressed JSON."],
  429: ["RATE_LIMITED", "Try again later."],
  504: ["PROVIDER_TIMEOUT", "Refresh the offer to try again."],
  503: ["UNAVAILABLE", "The service is temporarily unavailable."],
};
@Catch()
export class PlatformErrors implements ExceptionFilter {
  catch(error: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = responseStatus(error);
    const [code, message] = detail[status] ?? detail[503];
    response
      .set("Cache-Control", "private, no-store")
      .status(status)
      .json({
        code,
        detail: message,
        requestId: response.get("X-Request-Id") ?? randomUUID(),
      });
  }
}
