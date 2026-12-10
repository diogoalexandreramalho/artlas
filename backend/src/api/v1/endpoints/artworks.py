from typing import Annotated

from fastapi import APIRouter, Query

from api.v1.deps import DbSession, PaginationParams
from core.exceptions import NotFoundError
from repositories import artwork as artwork_repo
from schemas.artwork import ArtworkRead
from schemas.common import Page

router = APIRouter(prefix="/artworks", tags=["artworks"])


@router.get("", response_model=Page[ArtworkRead])
async def list_artworks(session: DbSession, pagination: PaginationParams) -> Page[ArtworkRead]:
    items, total = await artwork_repo.list_artworks(
        session, limit=pagination.limit, offset=pagination.offset
    )
    return Page[ArtworkRead](
        items=[ArtworkRead.model_validate(a) for a in items],
        total=total,
        limit=pagination.limit,
        offset=pagination.offset,
    )


# Declared before `/{slug}` so "random" isn't read as a slug.
@router.get("/random", response_model=list[ArtworkRead])
async def random_artworks(
    session: DbSession, limit: Annotated[int, Query(ge=1, le=24)] = 12
) -> list[ArtworkRead]:
    items = await artwork_repo.random_artworks(session, limit=limit)
    return [ArtworkRead.model_validate(a) for a in items]


@router.get("/{slug}", response_model=ArtworkRead)
async def get_artwork(session: DbSession, slug: str) -> ArtworkRead:
    artwork = await artwork_repo.get_by_slug(session, slug)
    if artwork is None:
        raise NotFoundError(f"Artwork '{slug}' not found.")
    return ArtworkRead.model_validate(artwork)
