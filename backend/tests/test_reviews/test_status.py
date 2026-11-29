from uuid import uuid4

import requests

from ..utils import BASE_URL_REVIEWS, Clearence


def test_status_only_returns_authenticated_users_reviews(users, games, create_review):
    author = users(f"StatusA{uuid4().hex[:8]}")
    viewer = users(f"StatusB{uuid4().hex[:8]}")
    first, second = games["mario"][:2]
    own = create_review(author, game_id=first, privacy=Clearence.OWNER)
    create_review(viewer, game_id=second)
    url = f"{BASE_URL_REVIEWS}/status"
    response = requests.post(url, cookies=author.cookies, json={"game_ids": [first, second, first]})
    assert response.status_code == 200, response.text
    rows = response.json()
    assert len(rows) == 1
    assert rows[0]["review_id"] == own.review_id
    assert rows[0]["game_id"] == first
    assert rows[0]["rating_num"] == own.rating_num
    assert isinstance(rows[0]["completed"], bool)
    assert isinstance(rows[0]["liked"], bool)
    assert requests.post(url, json={"game_ids": [first]}).status_code == 401
    assert requests.post(url, cookies=author.cookies, json={"game_ids": []}).json() == []
    assert requests.post(url, cookies=author.cookies, json={"game_ids": list(range(101))}).status_code == 422
