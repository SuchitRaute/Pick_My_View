import { Controller, Get, Inject, Module } from "@nestjs/common";
import { BookingController } from "../booking/controller";
import contract from "./openapi.json";
import { DiscoveryController } from "./discovery";
import { Database } from "./database";
import { AdminController } from "./admin";
import { FavoritesController } from "./favorites";
import { InventoryController, ReferralsController } from "./inventory";
import { AccountController, Identity } from "./identity";

@Controller("v1")
class ContractController {
  @Get("openapi.json") contract() {
    return contract;
  }
}

@Controller("health")
class PlatformReadiness {
  constructor(@Inject(Database) private readonly db: Database) {}

  @Get("ready") async ready() {
    // Check the runtime principal's read path and the required migration.
    const [probe] = await this.db.$queryRaw<{ usable: boolean }[]>`
      SELECT has_function_privilege(current_user,
        'public.discovery_release_available(uuid,integer,uuid,text)', 'EXECUTE')
        AND NOT has_schema_privilege(current_user, 'public', 'CREATE')
        AND NOT has_table_privilege(current_user, 'public.price', 'UPDATE')
        AND EXISTS (SELECT 1 FROM public.discovery_snapshot) AS usable`;
    if (!probe?.usable) throw new Error("Catalogue unavailable");
    return { ok: true };
  }
}

@Module({
  controllers: [
    PlatformReadiness,
    BookingController,
    AccountController,
    AdminController,
    FavoritesController,
    InventoryController,
    DiscoveryController,
    ReferralsController,
    ContractController,
  ],
  providers: [
    { provide: "BookingIdentity", useExisting: Identity },
    Database,
    Identity,
  ],
})
export class PlatformModule {}
