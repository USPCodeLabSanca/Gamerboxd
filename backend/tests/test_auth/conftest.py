import pytest
import requests

from ..utils import BASE_URL_AUTH, delete_account


@pytest.fixture
def login_request():
    """Fornece uma função para enviar uma solicitação de login."""

    def _login(email_or_username: str, password: str):
        return requests.post(
            BASE_URL_AUTH + "/login",
            json={"email_or_username": email_or_username, "password": password}
        )

    return _login


@pytest.fixture
def disposable_account(create_account, login_request):
    """Cria contas e as apaga no fim com cookies NOVOS.
    (Os cookies do cadastro podem já ter expirado quando o teste termina)"""
 
    created = []
 
    def _make(username: str):
        account = create_account(username, cleanup=False)
        created.append(account)
        return account
 
    yield _make
 
    for account in created:
        account.cookies = login_request(account.email, account.pwd).cookies
        delete_account(account)


@pytest.fixture
def tokens(disposable_account, login_request):
    """Faz login com uma conta nova e devolve {"access-token": ..., "refresh-token": ...}"""

    account = disposable_account("TokenTestUser")
    response = login_request(account.email, account.pwd)
    assert response.status_code == 200, response.json()

    cookies = response.cookies.get_dict()
    assert set(cookies) == {"access-token", "refresh-token"}
    return cookies
