from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, require_admin
from app.db.session import get_db
from app.models.user import User
from app.schemas.booking import BookingResponse
from app.services import booking_service

router = APIRouter(prefix="/api/bookings", tags=["Bookings"])


@router.get("/me", response_model=list[BookingResponse], status_code=status.HTTP_200_OK)
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[BookingResponse]:
    return booking_service.get_my_bookings(db, user=current_user)


@router.get("", response_model=list[BookingResponse], status_code=status.HTTP_200_OK)
def get_all_bookings(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[BookingResponse]:
    return booking_service.get_all_bookings_admin(db)


@router.post("/{booking_id}/cancel", response_model=BookingResponse, status_code=status.HTTP_200_OK)
def cancel_booking(
    booking_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BookingResponse:
    return booking_service.cancel_booking(db, user=current_user, booking_id=booking_id)
