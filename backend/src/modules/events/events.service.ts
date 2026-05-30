import { Injectable, NotFoundException, ForbiddenException, ConflictException } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { Prisma } from "../../generated/prisma/client";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async getByMonth(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return this.prisma.event.findMany({
      where: { event_at: { gte: start, lte: end } },
      orderBy: { event_at: "asc" },
    });
  }

  async getById(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException("Event not found");
    return event;
  }

  async create(dto: CreateEventDto, userId: string) {
    return this.prisma.event.create({
      data: {
        id: uuidv4(),
        title: dto.title,
        address: dto.address,
        description: dto.description,
        coordinates: dto.coordinates ?? [],
        organizer_user_id: userId,
        event_at: new Date(dto.eventAt),
      },
    });
  }

  async update(id: string, dto: UpdateEventDto) {
    await this.getById(id);
    const data: Prisma.EventUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.eventAt !== undefined) data.event_at = new Date(dto.eventAt);
    if (dto.address !== undefined) data.address = dto.address;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.coordinates !== undefined) data.coordinates = dto.coordinates;
    return this.prisma.event.update({ where: { id }, data });
  }

  async delete(id: string, userId: string): Promise<void> {
    const event = await this.getById(id);
    if (event.organizer_user_id !== userId) throw new ForbiddenException("Not your event");
    await this.prisma.event.delete({ where: { id } });
  }

  async joinEvent(eventId: string, userId: string) {
    const existing = await this.prisma.eventParticipant.findFirst({
      where: { event_id: eventId, user_id: userId },
    });
    if (existing) throw new ConflictException("Already joined");
    return this.prisma.eventParticipant.create({
      data: {
        id: uuidv4(),
        event_id: eventId,
        user_id: userId,
      },
    });
  }

  async leaveEvent(eventId: string, userId: string): Promise<void> {
    const participant = await this.prisma.eventParticipant.findFirst({
      where: { event_id: eventId, user_id: userId },
    });
    if (!participant) throw new NotFoundException("Not a participant");
    await this.prisma.eventParticipant.delete({ where: { id: participant.id } });
  }

  async getParticipants(eventId: string) {
    return this.prisma.eventParticipant.findMany({
      where: { event_id: eventId },
    });
  }

  async getDaysWithEvents(year: number, month: number): Promise<string[]> {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    const events = await this.prisma.event.findMany({
      where: { event_at: { gte: start, lte: end } },
      select: { event_at: true },
    });
    const days = new Set<string>();
    for (const event of events) {
      const d = event.event_at.getDate().toString();
      days.add(d);
    }
    return Array.from(days).sort((a, b) => Number(a) - Number(b));
  }
}
