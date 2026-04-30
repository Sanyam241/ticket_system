import { Ticket, CreateTicketRequest, TicketsResponse, TicketResponse, Priority } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

/**
 * Helper function to validate and extract ticket from response
 */
const extractTicketFromResponse = (data: unknown): Ticket => {
  // Handle different response structures
  const ticketData = (data as any)?.ticket || (data as any)?.data || data;
  
  if (!ticketData || typeof ticketData !== 'object') {
    console.error('Invalid response structure:', data);
    throw new Error('Invalid ticket data structure from API');
  }
  
  if (!('title' in ticketData)) {
    console.error('Missing required ticket fields:', ticketData);
    throw new Error('API response missing required ticket fields');
  }
  
  return ticketData as Ticket;
};

export const createTicket = async (
  title: string,
  description: string,
  priority: 'low' | 'medium' | 'high'
): Promise<Ticket> => {
  const payload: CreateTicketRequest = { title, description, priority };
  
  try {
    const response = await fetch(`${API_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to create ticket: ${response.status}`);
    }
    
    const data = await response.json();
    return extractTicketFromResponse(data);
  } catch (error) {
    console.error('Create ticket error:', error);
    throw error;
  }
};

export const getTickets = async (): Promise<Ticket[]> => {
  try {
    const response = await fetch(`${API_URL}/tickets`);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to fetch tickets: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Handle different response structures
    const ticketsData = (data as any)?.tickets || (data as any)?.data || [];
    
    if (!Array.isArray(ticketsData)) {
      console.error('Expected array of tickets, got:', typeof ticketsData);
      return [];
    }
    
    return ticketsData;
  } catch (error) {
    console.error('Get tickets error:', error);
    throw error;
  }
};

export const getTicketById = async (ticketId: string): Promise<Ticket> => {
  try {
    const response = await fetch(`${API_URL}/tickets/${ticketId}`);
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to fetch ticket: ${response.status}`);
    }
    
    const data = await response.json();
    console.debug('API Response for ticket:', data);
    
    return extractTicketFromResponse(data);
  } catch (error) {
    console.error('Get ticket error:', error);
    throw error;
  }
};

export const updateTicket = async (
  ticketId: string,
  title?: string,
  description?: string,
  priority?: Priority
): Promise<Ticket> => {
  const payload: Partial<CreateTicketRequest> = {};
  if (title !== undefined) payload.title = title;
  if (description !== undefined) payload.description = description;
  if (priority !== undefined) payload.priority = priority;

  try {
    const response = await fetch(`${API_URL}/tickets/${ticketId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to update ticket: ${response.status}`);
    }
    
    const data = await response.json();
    return extractTicketFromResponse(data);
  } catch (error) {
    console.error('Update ticket error:', error);
    throw error;
  }
};

export const resolveTicket = async (ticketId: string): Promise<Ticket> => {
  try {
    const response = await fetch(`${API_URL}/tickets/${ticketId}/resolve`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to resolve ticket: ${response.status}`);
    }
    
    const data = await response.json();
    return extractTicketFromResponse(data);
  } catch (error) {
    console.error('Resolve ticket error:', error);
    throw error;
  }
};

export const deleteTicket = async (ticketId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_URL}/tickets/${ticketId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const errorData = await response.text();
      console.error('API Error:', response.status, errorData);
      throw new Error(`Failed to delete ticket: ${response.status}`);
    }
  } catch (error) {
    console.error('Delete ticket error:', error);
    throw error;
  }
};