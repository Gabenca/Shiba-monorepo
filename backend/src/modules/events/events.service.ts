import { Injectable, NotFoundException, ForbiddenException, ConflictException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { Event as EventEntity } from "./event.entity";
import { EventParticipant } from "./event-participant.entity";

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(EventEntity)
    private readonly eventsRepository: Repository<EventEntity>,
    @InjectRepository(EventParticipant)
    private readonly participantsRepository: Repository<EventParticipant>,
  ) {}

  async getByMonth(year: number, month: number): Promise<EventEntity[]> {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    return this.eventsRepository.find({
      where: { event_at: Between(start, end) },
      order: { event_at: "ASC" },
    });
  }

  async getById(id: string): Promise<EventEntity> {
    const event = await this.eventsRepository.findOne({ where: { id } });
    if (!event) throw new NotFoundException("Event not found");
    return event;
  }

  async create(dto: Partial<EventEntity>, userId: string): Promise<EventEntity> {
    const event = this.eventsRepository.create({
      id: uuidv4(),
      ...dto,
      organizer_user_id: userId,
      event_at: new Date(dto.event_at as unknown as string),
    });
    return this.eventsRepository.save(event);
  }

  async update(id: string, dto: Partial<EventEntity>): Promise<EventEntity> {
    const event = await this.getById(id);
    if (dto.event_at) {
      dto.event_at = new Date(dto.event_at as unknown as string) as Date;
    }
    Object.assign(event, dto);
    return this.eventsRepository.save(event);
  }

  async delete(id: string, userId: string): Promise<void> {
    const event = await this.getById(id);
    if (event.organizer_user_id !== userId) throw new ForbiddenException("Not your event");
    await this.eventsRepository.remove(event);
  }

  async joinEvent(eventId: string, userId: string): Promise<EventParticipant> {
    const existing = await this.participantsRepository.findOne({
      where: { event_id: eventId, user_id: userId },
    });
    if (existing) throw new ConflictException("Already joined");
    const participant = this.participantsRepository.create({
      id: uuidv4(),
      event_id: eventId,
      user_id: userId,
    });
    return this.participantsRepository.save(participant);
  }

  async leaveEvent(eventId: string, userId: string): Promise<void> {
    const participant = await this.participantsRepository.findOne({
      where: { event_id: eventId, user_id: userId },
    });
    if (!participant) throw new NotFoundException("Not a participant");
    await this.participantsRepository.remove(participant);
  }

  async getParticipants(eventId: string): Promise<EventParticipant[]> {
    return this.participantsRepository.find({
      where: { event_id: eventId },
    });
  }

  async getDaysWithEvents(year: number, month: number): Promise<string[]> {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0, 23, 59, 59);
    const events = await this.eventsRepository.find({
      where: { event_at: Between(start, end) },
      select: ["event_at"],
    });
    const days = new Set<string>();
    for (const event of events) {
      const d = event.event_at.getDate().toString();
      days.add(d);
    }
    return Array.from(days).sort((a, b) => Number(a) - Number(b));
  }
}
