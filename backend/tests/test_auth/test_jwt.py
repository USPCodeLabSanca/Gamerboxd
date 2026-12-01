import time

import pytest
import requests

from .utils import (
    ping_api, set_cookie_headers, tamper_signature, cookie_value,
    assert_not_logged_in, assert_only_deletes, assert_renewed,
    ACCESS_EXP_S, REFRESH_EXP_S
)

from ..utils import BASE_URL_USERS, BASE_URL_AUTH

def test_valid_session_is_logged_in_without_renewal(tokens):
    """Verifica que com os dois tokens válidos não há renovação."""

    response = ping_api(tokens)

    assert response.status_code == 200, response.json()
    assert set_cookie_headers(response, "access-token") == []


def test_access_token_alone_does_not_log_in(tokens):
    """Verifica que o access-token sozinho não autentica."""

    assert_not_logged_in(ping_api({"access-token": tokens["access-token"]}))


def test_missing_access_token_is_renewed(tokens):
    """Verifica que refresh válido sem access-token gera um access-token novo."""

    response = ping_api({"refresh-token": tokens["refresh-token"]})

    assert_renewed(response, tokens["refresh-token"])


def test_garbage_access_token_is_renewed(tokens):
    """Verifica que um access-token inválido é tratado como ausente."""

    cookies = {"refresh-token": tokens["refresh-token"], "access-token": "not-a-jwt"}

    assert_renewed(ping_api(cookies), tokens["refresh-token"])


def test_refresh_token_in_access_cookie_is_rejected_and_renewed(tokens):
    """Verifica que um refresh-token colado no cookie de access não vale como access."""

    cookies = {
        "refresh-token": tokens["refresh-token"],
        "access-token": tokens["refresh-token"],
    }

    assert_renewed(ping_api(cookies), tokens["refresh-token"])


def test_post_to_ordinary_route_renews_missing_access_token(disposable_account, login_request):
    """Regressão: antes, todo POST/DELETE pulava a renovação, mesmo em rotas comuns."""

    follower = disposable_account("RenewFollower")
    target = disposable_account("RenewTarget")

    login_response = login_request(follower.email, follower.pwd)
    refresh = login_response.cookies["refresh-token"]

    url = BASE_URL_USERS + f"/follow/{target.user_id}"

    response = requests.post(url, cookies={"refresh-token": refresh})

    try:
        assert_renewed(response, refresh)

    finally:
        requests.delete(url, cookies={"refresh-token": refresh})


BAD_REFRESH = {
    "garbage": lambda t: "not-a-jwt",
    "tampered-signature": lambda t: tamper_signature(t["refresh-token"]),
    "access-token-as-refresh": lambda t: t["access-token"],
}

@pytest.mark.parametrize("make_bad", BAD_REFRESH.values(), ids=BAD_REFRESH.keys())
def test_invalid_refresh_token_is_not_logged_in(tokens, make_bad):
    """Verifica que refresh inválido deixa o usuário anônimo, mesmo com access válido."""

    cookies = {
        "refresh-token": make_bad(tokens),
        "access-token": tokens["access-token"],
    }

    assert_not_logged_in(ping_api(cookies))


def test_logout_without_access_token_does_not_reissue_it(tokens):
    """Verifica que o logout não recebe de volta o access-token que acabou de remover."""

    response = requests.delete(
        BASE_URL_AUTH + "/login", cookies={"refresh-token": tokens["refresh-token"]}
    )

    assert response.status_code == 200, response.json()
    assert_only_deletes(response, "access-token")
    assert_only_deletes(response, "refresh-token")


def test_account_deletion_without_access_token_does_not_issue_a_live_one(create_account, login_request):
    """Verifica que deletar a conta sem access-token não deixa um access-token válido para trás."""

    account = create_account("DeleteNoAccessUser", cleanup=False)
    login = login_request(account.email, account.pwd)

    response = requests.delete(
        BASE_URL_USERS, cookies={"refresh-token": login.cookies["refresh-token"]}
    )

    assert response.status_code == 200, response.json()
    for header in set_cookie_headers(response, "access-token"):
        assert cookie_value(header) == ""


def test_expired_access_token_is_renewed(tokens):
    """Verifica a renovação depois que o access-token realmente expira."""

    time.sleep(ACCESS_EXP_S + 2)

    # O cookie expirado ainda é enviado: o que vale é o `exp` dentro do JWT
    assert_renewed(ping_api(tokens), tokens["refresh-token"])


def test_logout_with_expired_access_token_does_not_reissue_it(tokens):
    """Verifica que o logout com access-token expirado só remove os cookies."""

    time.sleep(ACCESS_EXP_S + 2)

    response = requests.delete(BASE_URL_AUTH + "/login", cookies=tokens)

    assert response.status_code == 200, response.json()
    assert_only_deletes(response, "access-token")
    assert_only_deletes(response, "refresh-token")


def test_expired_refresh_token_is_not_logged_in(tokens):
    """Verifica que, depois que o refresh-token expira, o usuário é anônimo e nada é renovado."""

    time.sleep(REFRESH_EXP_S + 2)

    assert_not_logged_in(ping_api(tokens))
