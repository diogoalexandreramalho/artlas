from pydantic import BaseModel

from schemas.artist import ArtistRead
from schemas.artwork import ArtworkRead


class MovementRead(BaseModel):
    """One art movement plus what Artlas holds from it.

    `artworks` is capped (see `services.movement.WORKS_PER_MOVEMENT`);
    `artwork_count` is the full total.
    """

    name: str
    slug: str
    start_year: int
    end_year: int
    blurb: str
    hero: ArtworkRead | None
    artists: list[ArtistRead]
    artworks: list[ArtworkRead]
    artwork_count: int
