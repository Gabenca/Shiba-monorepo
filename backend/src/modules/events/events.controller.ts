import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query,
} from "@nestjs/common";
import { EventsService } from "./events.service";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { User } from "../users/user.entity";

@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Public()
  @Get()
  getByMonth(@Query("year") year: string, @Query("month") month: string) {
    return this.eventsService.getByMonth(Number(year), Number(month));
  }

  @Public()
  @Get("days")
  getDaysWithEvents(@Query("year") year: string, @Query("month") month: string) {
    return this.eventsService.getDaysWithEvents(Number(year), Number(month));
  }

  @Public()
  @Get(":id")
  getById(@Param("id") id: string) {
    return this.eventsService.getById(id);
  }

  @Post()
  create(@Body() dto: CreateEventDto, @CurrentUser() user: User) {
    return this.eventsService.create(dto, user.user_id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.update(id, dto);
  }

  @Delete(":id")
  delete(@Param("id") id: string, @CurrentUser() user: User) {
    return this.eventsService.delete(id, user.user_id);
  }

  @Post(":id/join")
  join(@Param("id") id: string, @CurrentUser() user: User) {
    return this.eventsService.joinEvent(id, user.user_id);
  }

  @Post(":id/leave")
  leave(@Param("id") id: string, @CurrentUser() user: User) {
    return this.eventsService.leaveEvent(id, user.user_id);
  }

  @Public()
  @Get(":id/participants")
  getParticipants(@Param("id") id: string) {
    return this.eventsService.getParticipants(id);
  }
}
