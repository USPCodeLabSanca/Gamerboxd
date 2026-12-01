from fastapi import Request
from jose import jwt
from starlette.middleware.base import BaseHTTPMiddleware

from ..services.security_services import add_cookie, decode_token


class SetUserLoginStateMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        """Avalia e armazena o status do login do usuário no request.state"""

        # Avalia o usuário e armazena o seu status no request.state
        user_id, needs_new_token = self.assess_user(request)
        user_login = {
            "logged_in": user_id is not None,
            "user_id": user_id
        }
        request.state.user_login = user_login

        # Encaminha para a rota requisitada
        response = await call_next(request)

        already_set = any(
            h.startswith("access-token=")
            for h in response.headers.getlist("set-cookie")
        )

        if needs_new_token and not already_set:
            response = add_cookie(response, request.app.state.jwt_config, "access-token", user_id)

        return response
    
    def assess_user(self, request: Request):
        """Avalia o estado do usuário a partir dos cookies da requisição"""

        cfg = request.app.state.jwt_config
        claims = {"issuer": cfg["iss"], "audience": cfg["aud"]}

        # Recupera o token de refresh do usuário
        refresh = request.cookies.get("refresh-token")
        if not refresh:
            return None, False

        try:
            decoded_refresh = decode_token(refresh, cfg["key"], "refresh-token", **claims)

        except (jwt.JWTError, AttributeError):
            return None, False
        
        user_id = decoded_refresh.get("sub")

        if user_id is None:
            return None, False

        # Recupera o token de acesso do usuário
        access = request.cookies.get("access-token")
        if not access:
            return user_id, True
        
        try:
            decode_token(access, cfg["key"], "access-token", **claims)

        except (jwt.JWTError, AttributeError):
            return user_id, True

        return user_id, False


