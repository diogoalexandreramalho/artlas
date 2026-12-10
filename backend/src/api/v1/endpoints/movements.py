from fastapi import APIRouter

from api.v1.deps import DbSession
from schemas.movement import MovementRead
from services import movement as movement_service

router = APIRouter(prefix="/movements", tags=["movements"])


@router.get("", response_model=list[MovementRead])
async def list_movements(session: DbSession) -> list[MovementRead]:
    return await movement_service.list_movements(session)
