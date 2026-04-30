from fastapi import APIRouter, HTTPException, status
from bson.objectid import ObjectId
from datetime import datetime
from app.database import get_tickets_collection
from app.schemas import CreateTicketRequest, UpdateTicketRequest
from app.models import Ticket

router = APIRouter(prefix="/tickets")

@router.post("", status_code=status.HTTP_201_CREATED)
def create_ticket(request: CreateTicketRequest):
    try:
        collection = get_tickets_collection()
        ticket = Ticket(
            title=request.title,
            description=request.description,
            priority=request.priority.value
        )
        result = collection.insert_one(ticket.to_dict())
        return {
            "_id": str(result.inserted_id),
            "title": ticket.title,
            "description": ticket.description,
            "priority": ticket.priority,
            "status": ticket.status,
            "created_at": ticket.created_at,
            "updated_at": ticket.updated_at
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

@router.get("")
def get_all_tickets():
    try:
        collection = get_tickets_collection()
        tickets = list(collection.find({}))
        formatted = [
            {
                "_id": str(t["_id"]),
                "title": t["title"],
                "description": t["description"],
                "priority": t["priority"],
                "status": t["status"],
                "created_at": t["created_at"],
                "updated_at": t["updated_at"]
            }
            for t in tickets
        ]
        return {"total": len(formatted), "tickets": formatted}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# GET /api/tickets/{id} - Get single ticket
@router.get("/{ticket_id}")
def get_ticket(ticket_id: str):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(status_code=400, detail="Invalid ticket ID")
        
        collection = get_tickets_collection()
        ticket = collection.find_one({"_id": ObjectId(ticket_id)})
        
        if not ticket:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        return {
            "_id": str(ticket["_id"]),
            "title": ticket["title"],
            "description": ticket["description"],
            "priority": ticket["priority"],
            "status": ticket["status"],
            "created_at": ticket["created_at"],
            "updated_at": ticket["updated_at"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# PATCH /api/tickets/{id} - Update ticket
@router.patch("/{ticket_id}")
def update_ticket(ticket_id: str, request: UpdateTicketRequest):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(status_code=400, detail="Invalid ticket ID")
        
        collection = get_tickets_collection()
        
        update_data = {}
        if request.title:
            update_data["title"] = request.title
        if request.description:
            update_data["description"] = request.description
        if request.priority:
            update_data["priority"] = request.priority.value
        
        update_data["updated_at"] = datetime.utcnow().isoformat()
        
        result = collection.find_one_and_update(
            {"_id": ObjectId(ticket_id)},
            {"$set": update_data},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        return {
            "_id": str(result["_id"]),
            "title": result["title"],
            "description": result["description"],
            "priority": result["priority"],
            "status": result["status"],
            "created_at": result["created_at"],
            "updated_at": result["updated_at"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# PATCH /api/tickets/{id}/resolve - Mark as resolved
@router.patch("/{ticket_id}/resolve")
def resolve_ticket(ticket_id: str):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(status_code=400, detail="Invalid ticket ID")
        
        collection = get_tickets_collection()
        
        result = collection.find_one_and_update(
            {"_id": ObjectId(ticket_id)},
            {"$set": {"status": "resolved", "updated_at": datetime.utcnow().isoformat()}},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        return {
            "_id": str(result["_id"]),
            "title": result["title"],
            "description": result["description"],
            "priority": result["priority"],
            "status": result["status"],
            "created_at": result["created_at"],
            "updated_at": result["updated_at"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# DELETE /api/tickets/{id} - Delete ticket
@router.delete("/{ticket_id}")
def delete_ticket(ticket_id: str):
    try:
        if not ObjectId.is_valid(ticket_id):
            raise HTTPException(status_code=400, detail="Invalid ticket ID")
        
        collection = get_tickets_collection()
        result = collection.delete_one({"_id": ObjectId(ticket_id)})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        return {"message": f"Ticket {ticket_id} deleted", "success": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")