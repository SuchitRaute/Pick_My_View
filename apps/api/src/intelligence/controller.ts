import {
  BadRequestException,
  Body,
  Controller,
  Header,
  HttpCode,
  HttpException,
  Post,
  ServiceUnavailableException,
} from "@nestjs/common";
import { recommendLocal, schema } from "./ranking";

@Controller("v1")
export class RecommendationController {
  private active = 0;
  private start = Date.now();
  private calls = 0;
  @Post("intelligence/recommendations")
  @Header("Cache-Control", "private, no-store")
  @HttpCode(200)
  async read(@Body() body: unknown) {
    if (Date.now() - this.start >= 60000) {
      this.start = Date.now();
      this.calls = 0;
    }
    if (++this.calls > 240 || this.active >= 4)
      throw new HttpException("Try again shortly.", 429);
    const parsed = schema.safeParse(body);
    if (!parsed.success)
      throw new BadRequestException("Check your preferences.");
    this.active++;
    try {
      const result = await recommendLocal(parsed.data).catch(() => {
        throw new ServiceUnavailableException("Review the journey and retry.");
      });
      if (!result) throw new BadRequestException("Review the current layout.");
      return result;
    } finally {
      this.active--;
    }
  }
}
