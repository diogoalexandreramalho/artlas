from services.movement import MOVEMENTS, movement_key, movement_slug


def test_movement_slug() -> None:
    assert movement_slug("Ukiyo-e") == "ukiyo-e"
    assert movement_slug("De Stijl") == "de-stijl"
    assert movement_slug("Post-Impressionism") == "post-impressionism"


def test_movement_key_ignores_case_and_spaces() -> None:
    assert movement_key(" ukiyo-E ") == movement_key("Ukiyo-e")


def test_movements_are_well_formed() -> None:
    assert len(MOVEMENTS) == 15
    assert len({movement_slug(m.name) for m in MOVEMENTS}) == len(MOVEMENTS)
    for m in MOVEMENTS:
        assert m.start_year < m.end_year, m.name
        assert m.blurb and m.hero_slug
