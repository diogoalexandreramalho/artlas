from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from models.artist import Artist
from models.artwork import Artwork


async def get_by_id(session: AsyncSession, artwork_id: int) -> Artwork | None:
    return await session.get(Artwork, artwork_id)


async def get_by_slug(session: AsyncSession, slug: str) -> Artwork | None:
    """`artwork.slug` is unique. Artist + museum eager-loaded via `lazy="joined"`."""
    stmt = select(Artwork).where(Artwork.slug == slug)
    return (await session.execute(stmt)).unique().scalar_one_or_none()


async def list_artworks(
    session: AsyncSession, *, limit: int, offset: int
) -> tuple[list[Artwork], int]:
    # `Artwork.artist` and `Artwork.museum` use lazy="joined" — single query, no N+1.
    items_stmt = (
        select(Artwork)
        .order_by(Artwork.year.asc().nulls_last(), Artwork.title)
        .limit(limit)
        .offset(offset)
    )
    total_stmt = select(func.count()).select_from(Artwork)
    items = list((await session.execute(items_stmt)).unique().scalars().all())
    total = (await session.execute(total_stmt)).scalar_one()
    return items, total


async def list_by_slugs(session: AsyncSession, slugs: list[str]) -> list[Artwork]:
    """The artworks among `slugs` that exist; unknown slugs are skipped."""
    stmt = select(Artwork).where(Artwork.slug.in_(slugs))
    return list((await session.execute(stmt)).unique().scalars().all())


async def list_by_artist_movement(
    session: AsyncSession, *, per_movement: int
) -> tuple[dict[str, list[Artwork]], dict[str, int]]:
    """Works grouped by their artist's movement (lower-cased), oldest first.

    Returns up to `per_movement` works per movement, plus each movement's full
    count. One query: a window ranks works inside each movement.
    """
    key = func.lower(Artist.movement)
    ranked = (
        select(
            Artwork.id.label("id"),
            key.label("movement"),
            func.row_number()
            .over(partition_by=key, order_by=(Artwork.year.asc().nulls_last(), Artwork.id))
            .label("rn"),
            func.count().over(partition_by=key).label("total"),
        )
        .join(Artist, Artwork.artist_id == Artist.id)
        .where(Artist.movement.is_not(None))
        .subquery()
    )
    stmt = (
        select(Artwork, ranked.c.movement, ranked.c.total)
        .join(ranked, ranked.c.id == Artwork.id)
        .where(ranked.c.rn <= per_movement)
        .order_by(ranked.c.movement, ranked.c.rn)
    )
    works: dict[str, list[Artwork]] = {}
    counts: dict[str, int] = {}
    for artwork, movement, total in (await session.execute(stmt)).unique().all():
        works.setdefault(movement, []).append(artwork)
        counts[movement] = total
    return works, counts


async def random_artworks(session: AsyncSession, *, limit: int) -> list[Artwork]:
    """A random sample of artworks that have a picture (home page "salon wall").

    `ORDER BY random()` scans the table — fine at seed size. Swap for
    `TABLESAMPLE` once the Wikidata ETL makes the table large.
    """
    stmt = (
        select(Artwork).where(Artwork.image_url.is_not(None)).order_by(func.random()).limit(limit)
    )
    return list((await session.execute(stmt)).unique().scalars().all())


async def search_artworks(session: AsyncSession, *, q: str, limit: int) -> list[Artwork]:
    """Rank artworks by max(word_similarity(q, title), word_similarity(q, artist.name)).

    Joins artists so typing 'picasso' returns his artworks even when his name
    doesn't appear in the title. Uses `%>` (word trigram) instead of `%` —
    handles partial queries like 'starri' that the full-string operator misses.
    """
    title_score = func.word_similarity(q, Artwork.title)
    artist_score = func.word_similarity(q, Artist.name)
    score = func.greatest(title_score, artist_score)

    stmt = (
        select(Artwork)
        .join(Artist, Artwork.artist_id == Artist.id)
        .where(or_(Artwork.title.op("%>")(q), Artist.name.op("%>")(q)))
        .order_by(score.desc())
        .limit(limit)
    )
    return list((await session.execute(stmt)).unique().scalars().all())
