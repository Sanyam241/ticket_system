export type Priority = 'low' | 'medium' | 'high';
export type Status = 'open' | 'resolved';

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  created_at: string;
  updated_at?: string;
}

export interface CreateTicketRequest {
  title: string;
  description: string;
  priority: Priority;
}

export interface TicketsResponse {
  tickets: Ticket[];
}

export interface TicketResponse {
  ticket: Ticket;
}

export interface ErrorResponse {
  error: string;
  message?: string;
}