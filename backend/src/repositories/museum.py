from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from models.artwork import Artwork
from models.museum import Museum
from schemas.city import CitySummary

MAX_CITY_IMAGES = 5


async def get_by_wikidata_id(session: AsyncSession, wikidata_id: str) -> Museum | None:
    """`museum.wikidata_id` is unique."""
    stmt = select(Museum).where(Museum.wikidata_id == wikidata_id)
    return (await session.execute(stmt)).scalar_one_or_none()


async def list_artworks_by_museum(session: AsyncSession, museum_id: int) -> list[Artwork]:
    """Artworks held by a museum.

    `Artwork.artist` and `.museum` eager-load via `lazy="joined"`.
    """
    stmt = (
        select(Artwork)
        .where(Artwork.museum_id == museum_id)
        .order_by(Artwork.year.asc().nulls_last(), Artwork.title)
    )
    return list((await session.execute(stmt)).unique().scalars().all())


async def list_museums(
    session: AsyncSession, *, limit: int, offset: int
) -> tuple[list[Museum], int]:
    items_stmt = select(Museum).order_by(Museum.name).limit(limit).offset(offset)
    total_stmt = select(func.count()).select_from(Museum)
    items = list((await session.execute(items_stmt)).scalars().all())
    total = (await session.execute(total_stmt)).scalar_one()
    return items, total


async def list_cities(session: AsyncSession, *, limit: int) -> list[CitySummary]:
    """Cities ranked by how many catalogued works they hold (home "Explore by city").

    `image_urls` carries a few artwork pictures so the card can fall back to the
    next one if an image fails to load.
    """
    stmt = (
        select(
            Museum.city,
            Museum.country,
            func.count(func.distinct(Museum.id)).label("museum_count"),
            func.count(Artwork.id).label("artwork_count"),
            func.array_remove(func.array_agg(Artwork.image_url), None).label("image_urls"),
        )
        .join(Artwork, Artwork.museum_id == Museum.id)
        .where(Museum.city.is_not(None))
        .group_by(Museum.city, Museum.country)
        .order_by(func.count(Artwork.id).desc(), Museum.city)
        .limit(limit)
    )
    rows = (await session.execute(stmt)).all()
    return [
        CitySummary(
            city=r.city,
            country=r.country,
            museum_count=r.museum_count,
            artwork_count=r.artwork_count,
            image_urls=list(r.image_urls or [])[:MAX_CITY_IMAGES],
        )
        for r in rows
    ]


async def search_museums(session: AsyncSession, *, q: str, limit: int) -> list[Museum]:
    score = func.word_similarity(q, Museum.name)
    stmt = select(Museum).where(Museum.name.op("%>")(q)).order_by(score.desc()).limit(limit)
    return list((await session.execute(stmt)).scalars().all())
