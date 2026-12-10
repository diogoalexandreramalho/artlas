from pydantic import BaseModel


class CitySummary(BaseModel):
    city: str
    country: str | None
    museum_count: int
    artwork_count: int
    image_urls: list[str]
