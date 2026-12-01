from .data import DB_update_list_updated_at
from ....models.schemas.game import GameComplete
from ....models.schemas.list import ListOutOverview
from ....models.schemas.user import User
from ....utils.utils import db_query, visible_lists_condition
from ....utils import pagination as pag

@db_query
async def DB_create_list_game(conn, list_id, game_id):
    """Inclui um game em uma lista"""

    await conn.execute('''
        INSERT INTO ListContent(list, game) VALUES($1, $2)
    ''', list_id, game_id)

    await DB_update_list_updated_at(conn, list_id)


@db_query
async def DB_delete_list_game(conn, list_id: str, game_id: int):
    """Remove um game de uma lista"""

    await conn.execute('''
        DELETE FROM ListContent WHERE list = $1 AND game = $2
    ''', list_id, game_id)

    await DB_update_list_updated_at(conn, list_id)


@db_query
async def DB_read_game_in_list(conn, list_id: str, game_id: str):
    """Verifica se um game já pertence a uma lista"""

    game_exists = await conn.fetchval('''
        SELECT COUNT(*) FROM ListContent WHERE list = $1 AND game = $2
    ''', list_id, game_id)

    return True if game_exists > 0 else False
    

@db_query
async def DB_read_list_games(conn, list_id: str, page_query: pag.PageQuery):
    """Busca uma página de jogos de uma lista"""

    async with conn.transaction():

        clauses = pag.PageClauses(
            basic_conditions=[("lc.list = $1", list_id)],
            table_alias="lc",
            col2="game",
            search_col="g.title"
        )

        # Conta quantas jogos da lista correspondem a busca
        where, order_by, cursor_cols, params = pag.build_where(clauses, page_query, True)
        total_games = await conn.fetchval(f'''
            SELECT COUNT(*)
            FROM Games g
            LEFT JOIN ListContent lc ON lc.game = g.id
            WHERE {where}
        ''', *params)

        # Pega uma página de jogo
        where, order_by, cursor_cols, params = pag.build_where(clauses, page_query, False)
        rows = await conn.fetch(f'''
            SELECT g.id AS game_id, g.title, g.picture, g.year,
                COUNT(r.liked) FILTER (WHERE r.liked = true) AS like_count,
                COUNT(r.completed) FILTER (WHERE r.completed = true) AS complete_count,
                COUNT(r.game) AS review_count,
                COALESCE(ROUND(AVG(r.rating_num)::numeric, 2), NULL) AS gamerboxd_rating,
                {cursor_cols}
            FROM Games g
            LEFT JOIN ListContent lc ON lc.game = g.id
            LEFT JOIN Reviews r ON r.game = g.id
            WHERE {where}
            GROUP BY g.id, g.title, g.picture, g.year, lc.created_at, lc.game
            ORDER BY {order_by}
            LIMIT ${len(params)}
        ''', *params)

        has_more = len(rows) > page_query.page_size
        rows = list(rows[:page_query.page_size])

        games = [GameComplete(
            game_id=r["game_id"],
            title=r["title"],
            picture=r["picture"],
            year=r["year"],
            like_count=r["like_count"],
            completed_count=r["complete_count"],
            review_count=r["review_count"],
            gamerboxd_rating=float(r["gamerboxd_rating"]) if r["gamerboxd_rating"] is not None else None
        ) for r in rows]

        return pag.PageResult(
            total=total_games,
            page_len=len(rows),
            content=games,
            current_url=page_query.cursor,
            next_url=pag.encode_tuple_to_cursor((rows[-1]["main_col"], rows[-1]["other_col"])) if has_more else None
        )


@db_query
async def DB_read_lists_with_game(conn, user_id: str, game_id: str, page_query: pag.PageQuery):
    """Busca uma página de listas do gamerboxd"""

    async with conn.transaction():

        clauses = pag.PageClauses(
            basic_conditions=[
                (visible_lists_condition("$1", True), user_id),
                ("lc.game = $2", game_id)
            ],
            table_alias="l",
            col2="id",
            search_col="l.name"
        )

        # Conta quantas listas criadas pelo usuário correspondem a busca
        where, order_by, cursor_cols, params = pag.build_where(clauses, page_query, True)
        total_lists = await conn.fetchval(f'''
            SELECT COUNT(*)
            FROM Lists l
            JOIN ListContent lc ON lc.list = l.id
            WHERE {where}
        ''', *params)

        # Pega uma página de listas criadas
        where, order_by, cursor_cols, params = pag.build_where(clauses, page_query, False)
        rows = await conn.fetch(f'''
            SELECT l.id AS list_id, l.name, u.id AS user_id, u.username, u.pfp, l.privacy,
            (SELECT COUNT(*) FROM SavedLists sl WHERE sl.list = l.id) AS save_count,
            (SELECT g.picture FROM ListContent lc_cover
            JOIN Games g ON g.id = lc_cover.game
            WHERE lc_cover.list = l.id AND g.picture IS NOT NULL
            ORDER BY lc_cover.created_at ASC
            LIMIT 1) AS cover,
            {cursor_cols}
            FROM Lists l
            JOIN Users u ON u.id = l.creator
            JOIN ListContent lc ON l.id = lc.list
            WHERE {where}
            ORDER BY {order_by}
            LIMIT ${len(params)}
        ''', *params)

        has_more = len(rows) > page_query.page_size
        rows = list(rows[:page_query.page_size])

        lists = [ListOutOverview(
            name=r["name"],
            list_id=r["list_id"],
            creator=User(user_id=r["user_id"], username=r["username"], pfp=r["pfp"]),
            saves_count=r["save_count"],
            cover_picture=r["cover"],
            privacy=r["privacy"]
        ) for r in rows]

        return pag.PageResult(
            total=total_lists,
            page_len=len(rows),
            content=lists,
            current_url=page_query.cursor,
            next_url=pag.encode_tuple_to_cursor((rows[-1]["main_col"], rows[-1]["other_col"])) if has_more else None
        )



