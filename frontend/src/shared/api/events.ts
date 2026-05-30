import { api } from "./client";

export interface CalendarEvent {
  id: string;
  title: string;
  event_at: string;
  address?: string;
  description?: string;
  organizer_user_id: string;
  coordinates?: number[];
}

export async function getEventsByMonth(year: number, month: number): Promise<CalendarEvent[]> {
  return api.get<CalendarEvent[]>(`/events?year=${year}&month=${month}`);
}

export async function getDaysWithEvents(year: number, month: number): Promise<string[]> {
  return api.get<string[]>(`/events/days?year=${year}&month=${month}`);
}

export async function getEvent(id: string): Promise<CalendarEvent> {
  return api.get<CalendarEvent>(`/events/${id}`);
}

export async function createEvent(data: Partial<CalendarEvent>): Promise<CalendarEvent> {
  return api.post<CalendarEvent>("/events", data);
}

export async function updateEvent(id: string, data: Partial<CalendarEvent>): Promise<CalendarEvent> {
  return api.patch<CalendarEvent>(`/events/${id}`, data);
}

export async function deleteEvent(id: string): Promise<void> {
  await api.delete(`/events/${id}`);
}

export async function joinEvent(eventId: string): Promise<void> {
  await api.post(`/events/${eventId}/join`);
}

export async function leaveEvent(eventId: string): Promise<void> {
  await api.post(`/events/${eventId}/leave`);
}

export async function getEventParticipants(eventId: string): Promise<{ user_id: string }[]> {
  return api.get<{ user_id: string }[]>(`/events/${eventId}/participants`);
}
