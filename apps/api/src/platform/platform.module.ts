import { Controller, Get, Module } from "@nestjs/common";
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

@Module({
  controllers: [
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
