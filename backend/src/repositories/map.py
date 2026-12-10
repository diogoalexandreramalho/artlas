from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from models.artwork import Artwork
from models.museum import Museum


async def list_artworks_in_bbox(
    session: AsyncSession, *, bbox: tuple[float, float, float, float]
) -> list[tuple[Museum, list[Artwork]]]:
    """Museums in `bbox` that hold at least one artwork, paired with their works.

    Two queries: museums first, then their artworks with `museum_id IN (...)`.
    Cheaper than `selectinload` gymnastics and avoids N+1. Searching and
    spotlighting happen client-side on this payload (Map B).
    """
    min_lng, min_lat, max_lng, max_lat = bbox
    museum_stmt = (
        select(Museum)
        .where(Museum.longitude.between(min_lng, max_lng))
        .where(Museum.latitude.between(min_lat, max_lat))
        .order_by(Museum.name)
    )
    museums = list((await session.execute(museum_stmt)).scalars().all())
    if not museums:
        return []

    artwork_stmt = (
        select(Artwork)
        .options(joinedload(Artwork.artist))
        .where(Artwork.museum_id.in_([m.id for m in museums]))
        .order_by(Artwork.year.asc().nulls_last(), Artwork.title)
    )
    artworks = list((await session.execute(artwork_stmt)).unique().scalars().all())

    by_museum: dict[int, list[Artwork]] = {}
    for a in artworks:
        if a.museum_id is not None:
            by_museum.setdefault(a.museum_id, []).append(a)
    return [(m, by_museum[m.id]) for m in museums if m.id in by_museum]
