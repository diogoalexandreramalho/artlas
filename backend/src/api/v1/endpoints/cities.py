from typing import Annotated

from fastapi import APIRouter, Query

from api.v1.deps import DbSession
from repositories import museum as museum_repo
from schemas.city import CitySummary

router = APIRouter(prefix="/cities", tags=["cities"])


@router.get("", response_model=list[CitySummary])
async def list_cities(
    session: DbSession, limit: Annotated[int, Query(ge=1, le=50)] = 8
) -> list[CitySummary]:
    return await museum_repo.list_cities(session, limit=limit)
