from ..models.schemas.game import GameOverview, GamesOut
from ..services.db_services.game import DB_upsert_games, DB_read_games_full_batch


async def _fetch_rawg_page(conn, exconn, url, detail):
    async with exconn.get(url) as response:
        response.raise_for_status()
        payload = await response.json()

    games = [
        GameOverview(
            game_id=result["id"], title=result["name"],
            picture=result.get("background_image"),
            year=int(result["released"][:4]) if result.get("released") else None,
        )
        for result in payload["results"]
    ]
    unique = list({game.game_id: game for game in games}.values())
    async with conn.transaction():
        await DB_upsert_games(conn, unique)
        if detail:
            details = await DB_read_games_full_batch(conn, [g.game_id for g in unique])
            games = [details[g.game_id] for g in games]

    return GamesOut(total=payload["count"], count=len(games), games=games)


async def search_rawg_games_complete(conn, exconn, url):
    return await _fetch_rawg_page(conn, exconn, url, True)


async def search_rawg_games_overview(conn, exconn, url):
    return await _fetch_rawg_page(conn, exconn, url, False)
