import os
import requests

from ..utils import BASE_URL_AUTH, NOT_LOGGED_IN_MSG

ACCESS_EXP_S = float(os.getenv("ACCESS_TOKEN_DURATION_MIN", "10")) * 60
REFRESH_EXP_S = float(os.getenv("REFRESH_TOKEN_DURATION_MIN", "60")) * 60


def ping_api(cookies: dict | None = None):
    """Chama uma rota que exige login com os cookies dados"""

    return requests.get(BASE_URL_AUTH + "/me", cookies=cookies)


def set_cookie_headers(response, name: str):
    """Todos os headers Set-Cookie da resposta para o cookie `name`"""
    
    return [
        h for h in response.raw.headers.getlist("Set-Cookie")
        if h.partition("=")[0] == name
    ]


def cookie_value(header: str):
    """Retorna o cookie inteiro"""
    return header.split(";", 1)[0].partition("=")[2].strip('"')


def assert_not_logged_in(response):
    """Garante que o usuário não está logado, logo não possui access-token"""

    assert response.status_code == 401, response.json()
    assert response.json() == NOT_LOGGED_IN_MSG
    assert set_cookie_headers(response, "access-token") == []


def assert_renewed(response, refresh_token: str):
    """Garante que a resposta trouxe exatamente um access-token novo e que ele funciona"""

    assert response.status_code == 200, response.json()

    headers = set_cookie_headers(response, "access-token")
    assert len(headers) == 1, headers

    new_access = cookie_value(headers[0])
    assert new_access != ""

    attributes = headers[0].lower()
    assert "; httponly" in attributes
    assert "max-age=" in attributes

    # O token novo tem que ser aceito, e não deve gerar outra renovação
    follow_up = ping_api({"refresh-token": refresh_token, "access-token": new_access})
    assert follow_up.status_code == 200, follow_up.json()
    assert set_cookie_headers(follow_up, "access-token") == []


def assert_only_deletes(response, name: str):
    """Garante que a resposta só remove o cookie (não emite um novo)"""

    headers = set_cookie_headers(response, name)
    assert len(headers) == 1, headers
    assert cookie_value(headers[0]) == ""
    assert "max-age=0" in headers[0].lower()


def tamper_signature(token: str) -> str:
    """Troca um caractere no meio da assinatura (o último caractere tem bits sem uso)"""
    
    replacement = "A" if token[-5] != "A" else "B"
    return token[:-5] + replacement + token[-4:]
