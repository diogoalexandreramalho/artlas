"""Art movements: a curated list joined with the artists and works we hold.

The list is editorial (names, dates and blurbs from the Artlas design), so it
lives in code, not the database. Artists link to a movement through
`artist.movement`, matched case-insensitively on the movement name.
"""

import re
from dataclasses import dataclass

from sqlalchemy.ext.asyncio import AsyncSession

from repositories import artist as artist_repo
from repositories import artwork as artwork_repo
from schemas.artist import ArtistRead
from schemas.artwork import ArtworkRead
from schemas.movement import MovementRead

WORKS_PER_MOVEMENT = 12


@dataclass(frozen=True)
class Movement:
    name: str
    start_year: int
    end_year: int
    blurb: str
    # Slug of the work shown on the timeline; skipped if not in the catalogue.
    hero_slug: str


MOVEMENTS: tuple[Movement, ...] = (
    Movement(
        "Early Renaissance",
        1400,
        1495,
        "Florentine rediscovery of classical proportion, perspective, and naturalism.",
        "the-birth-of-venus",
    ),
    Movement(
        "Northern Renaissance",
        1430,
        1580,
        "Flemish and German painters refine oil glazes and dense symbolic detail.",
        "the-garden-of-earthly-delights",
    ),
    Movement(
        "High Renaissance",
        1495,
        1527,
        "A brief peak of harmonious composition: Leonardo, Michelangelo, Raphael.",
        "mona-lisa",
    ),
    Movement(
        "Baroque",
        1600,
        1750,
        "High drama, deep shadow, theatrical light. Painted sermons.",
        "las-meninas",
    ),
    Movement(
        "Dutch Golden Age",
        1600,
        1700,
        "A merchant republic painting itself: domestic scenes, light, weather, money.",
        "girl-with-a-pearl-earring",
    ),
    Movement(
        "Ukiyo-e",
        1660,
        1900,
        "Japanese woodblock prints of the floating world: kabuki, courtesans, Mt Fuji.",
        "the-great-wave-off-kanagawa",
    ),
    Movement(
        "Impressionism",
        1872,
        1892,
        "Painted outdoors, broken brushwork, the moment over the subject.",
        "water-lilies",
    ),
    Movement(
        "Pointillism",
        1886,
        1905,
        "Dots of pure colour mixed in the eye, not on the palette.",
        "a-sunday-on-la-grande-jatte",
    ),
    Movement(
        "Post-Impressionism",
        1886,
        1905,
        "Cézanne, Van Gogh, Gauguin push past Impressionism toward structure and symbol.",
        "the-starry-night",
    ),
    Movement(
        "Art Nouveau",
        1890,
        1910,
        "Sinuous lines, gold leaf, decorative pattern. Painting meets ornament.",
        "the-kiss",
    ),
    Movement(
        "Expressionism",
        1905,
        1925,
        "Inner anxiety made visible: colour and distortion as feeling.",
        "the-scream",
    ),
    Movement(
        "Cubism",
        1907,
        1922,
        "Picasso and Braque shatter the single viewpoint. Multiple angles at once.",
        "guernica",
    ),
    Movement(
        "De Stijl",
        1917,
        1931,
        "Reduced to lines, right angles, and the three primaries.",
        "composition-ii-in-red-blue-and-yellow",
    ),
    Movement(
        "Surrealism",
        1924,
        1966,
        "Dream logic, automatic drawing, the unconscious as subject.",
        "the-persistence-of-memory",
    ),
    Movement(
        "Regionalism",
        1930,
        1945,
        "American midwestern realism: small towns, plain faces, refusal of European modernism.",
        "american-gothic",
    ),
)


def movement_slug(name: str) -> str:
    """'Ukiyo-e' → 'ukiyo-e', 'De Stijl' → 'de-stijl'. Used as the page anchor."""
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def movement_key(name: str) -> str:
    """Case-insensitive match key between this list and `artist.movement`."""
    return name.strip().lower()


async def list_movements(session: AsyncSession) -> list[MovementRead]:
    """All movements, chronological, each with its artists and first works."""
    artists = await artist_repo.list_with_movement(session)
    works, counts = await artwork_repo.list_by_artist_movement(
        session, per_movement=WORKS_PER_MOVEMENT
    )
    heroes = {
        a.slug: a
        for a in await artwork_repo.list_by_slugs(session, [m.hero_slug for m in MOVEMENTS])
    }

    out: list[MovementRead] = []
    for m in sorted(MOVEMENTS, key=lambda m: (m.start_year, m.name)):
        key = movement_key(m.name)
        hero = heroes.get(m.hero_slug)
        out.append(
            MovementRead(
                name=m.name,
                slug=movement_slug(m.name),
                start_year=m.start_year,
                end_year=m.end_year,
                blurb=m.blurb,
                hero=ArtworkRead.model_validate(hero) if hero else None,
                artists=[
                    ArtistRead.model_validate(a)
                    for a in artists
                    if a.movement and movement_key(a.movement) == key
                ],
                artworks=[ArtworkRead.model_validate(w) for w in works.get(key, [])],
                artwork_count=counts.get(key, 0),
            )
        )
    return out
