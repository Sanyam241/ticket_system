from pydantic import BaseModel
from enum import Enum

class PriorityEnum(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"

class CreateTicketRequest(BaseModel):
    title: str
    description: str
    priority: PriorityEnum = PriorityEnum.MEDIUM

class UpdateTicketRequest(BaseModel):
    title: str = None
    description: str = None
    priority: PriorityEnum = None

class TicketResponse(BaseModel):
    id: str
    title: str
    description: str
    priority: str
    status: str
    created_at: str
    updated_at: str

class TicketListResponse(BaseModel):
    total: int
    tickets: list

class MessageResponse(BaseModel):
    message: str
    success: bool