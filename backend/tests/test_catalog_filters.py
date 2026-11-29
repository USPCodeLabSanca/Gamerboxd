import requests
from .utils import BASE_URL


def test_catalog_rejects_invalid_filters():
    url = f"{BASE_URL}/games/catalog"
    for params in ({"sort": "invalid"}, {"decade": 2050}, {"page": 0}, {"page_size": 51}):
        assert requests.get(url, params=params).status_code == 422


def test_catalog_returns_bounded_sorted_page():
    response = requests.get(f"{BASE_URL}/games/catalog", params={"sort": "year:desc", "page_size": 5})
    assert response.status_code == 200, response.text
    data = response.json()
    assert data["count"] == len(data["games"]) <= 5
    years = [game["year"] for game in data["games"] if game["year"] is not None]
    assert years == sorted(years, reverse=True)
