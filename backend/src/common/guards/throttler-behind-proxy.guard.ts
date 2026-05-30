import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";

@Injectable()
export class ThrottlerBehindProxyGuard extends ThrottlerGuard {
  protected override async getTracker(req: Record<string, unknown>): Promise<string> {
    const ip = ((req as Record<string, unknown>).ips as string[] | undefined)?.[0]
      ?? (req as Record<string, unknown>).ip as string;
    return ip ?? "unknown";
  }
}
