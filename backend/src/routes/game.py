from fastapi import Depends, APIRouter, Query, HTTPException
from urllib.parse import urlencode
from fastapi.responses import JSONResponse

from ..services.rawg_services import *
from ..services.db_services.game import DB_read_game_full, DB_read_filtered_catalog, CATALOG_ORDERS
from . import dependencies as dep
from ..utils import errors as err

game_router = APIRouter(prefix="/games", tags=["game"])

  
@game_router.get("")
async def search_games(detail: bool, search: str = "", page: int = Query(1, ge=1), page_size: int = Query(20, ge=1, le=50),
        conn = Depends(dep.get_conn), exconn = Depends(dep.get_exconn), rawg = Depends(dep.get_rawg)):
        """Busca jogos pelo nome"""

        url = rawg + "&" + urlencode({"search": search, "page": page, "page_size": page_size})
        games = (await search_rawg_games_complete(conn, exconn, url)
                if detail else await search_rawg_games_overview(conn, exconn, url)) 


        return JSONResponse(games.model_dump())


@game_router.get("/catalog")
async def filtered_catalog(search: str = "", page: int = Query(1, ge=1),
                           page_size: int = Query(20, ge=1, le=50),
                           sort: str = "relevance", decade: int | None = None,
                           conn=Depends(dep.get_conn)):
    if sort not in CATALOG_ORDERS or decade not in (None, 1980, 1990, 2000, 2010, 2020):
        raise HTTPException(status_code=422, detail="Invalid catalog filter")
    games = await DB_read_filtered_catalog(conn, search, page_size, page, sort, decade)
    return JSONResponse(games.model_dump())


@game_router.get("/{game_id}")
async def search_game(game_id: int, conn = Depends(dep.get_conn)):
    """Busca dados completos de um jogo pelo game_id"""

    game = await DB_read_game_full(conn, game_id)

    if game is None:
        raise err.QueryError(404, err.GAME_NOT_FOUND_MSG)

    return JSONResponse(game.model_dump())



        