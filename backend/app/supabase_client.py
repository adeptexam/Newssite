"""Lightweight Supabase REST, Auth, RPC, and Storage client over httpx."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any
from urllib.parse import urlencode

import httpx

from .config import Settings


class SupabaseError(Exception):
    """Raised when a Supabase HTTP call fails or returns an error payload."""

    def __init__(self, message: str, status_code: int = 502, details: Any = None) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.details = details


def _is_opaque_key(key: str) -> bool:
    return key.startswith("sb_publishable_") or key.startswith("sb_secret_")


@dataclass
class SupabaseClient:
    """Thin Supabase client preserving RLS via user Bearer tokens or admin service role."""

    url: str
    anon_key: str
    service_role_key: str = ""
    timeout: float = 15.0

    def _headers(
        self,
        *,
        bearer_token: str | None = None,
        use_service_role: bool = False,
        extra: dict[str, str] | None = None,
    ) -> dict[str, str]:
        if use_service_role:
            if not self.service_role_key:
                raise SupabaseError(
                    "SUPABASE_SERVICE_ROLE_KEY is not configured on the server.",
                    status_code=503,
                )
            api_key = self.service_role_key
        else:
            if not self.url or not self.anon_key:
                raise SupabaseError(
                    "Supabase URL or publishable key is not configured.",
                    status_code=503,
                )
            api_key = self.anon_key

        headers: dict[str, str] = {
            "apikey": api_key,
            "Accept": "application/json",
        }
        token = bearer_token or (api_key if not _is_opaque_key(api_key) else None)
        if token:
            headers["Authorization"] = f"Bearer {token}"
        if extra:
            headers.update(extra)
        return headers

    def _request(
        self,
        method: str,
        path: str,
        *,
        params: dict[str, Any] | list[tuple[str, str]] | None = None,
        json_body: Any = None,
        bearer_token: str | None = None,
        use_service_role: bool = False,
        extra_headers: dict[str, str] | None = None,
    ) -> Any:
        headers = self._headers(
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra=extra_headers,
        )
        full_url = f"{self.url}{path}"
        try:
            with httpx.Client(timeout=self.timeout) as client:
                resp = client.request(
                    method,
                    full_url,
                    params=params,
                    json=json_body,
                    headers=headers,
                )
        except httpx.RequestError as exc:
            raise SupabaseError(f"Supabase network error: {exc}", status_code=502) from exc

        if resp.status_code >= 400:
            try:
                payload = resp.json()
                msg = (
                    payload.get("message")
                    or payload.get("error_description")
                    or payload.get("msg")
                    or payload.get("error")
                    or resp.text
                )
            except Exception:
                payload = resp.text
                msg = resp.text or f"Supabase error ({resp.status_code})"
            raise SupabaseError(str(msg), status_code=resp.status_code, details=payload)

        if resp.status_code == 204 or not resp.content:
            return None
        content_type = resp.headers.get("content-type", "")
        if "json" in content_type:
            return resp.json()
        return resp.text

    def select(
        self,
        table: str,
        *,
        select: str = "*",
        filters: dict[str, Any] | list[tuple[str, str]] | None = None,
        order: str | None = None,
        limit: int | None = None,
        offset: int | None = None,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> list[dict[str, Any]]:
        params: list[tuple[str, str]] = [("select", select)]
        if isinstance(filters, dict):
            for k, v in filters.items():
                params.append((k, str(v)))
        elif isinstance(filters, list):
            params.extend(filters)
        if order:
            params.append(("order", order))
        if limit is not None:
            params.append(("limit", str(limit)))
        if offset is not None:
            params.append(("offset", str(offset)))
        data = self._request(
            "GET",
            f"/rest/v1/{table}",
            params=params,
            bearer_token=bearer_token,
            use_service_role=use_service_role,
        )
        return data if isinstance(data, list) else []

    def insert(
        self,
        table: str,
        payload: dict[str, Any] | list[dict[str, Any]],
        *,
        returning: str = "representation",
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        return self._request(
            "POST",
            f"/rest/v1/{table}",
            json_body=payload,
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra_headers={"Prefer": f"return={returning}"},
        )

    def upsert(
        self,
        table: str,
        payload: dict[str, Any] | list[dict[str, Any]],
        *,
        on_conflict: str | None = None,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        params = [("on_conflict", on_conflict)] if on_conflict else None
        return self._request(
            "POST",
            f"/rest/v1/{table}",
            params=params,
            json_body=payload,
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra_headers={"Prefer": "resolution=merge-duplicates,return=representation"},
        )

    def update(
        self,
        table: str,
        filters: dict[str, Any],
        payload: dict[str, Any],
        *,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        params = [(k, str(v)) for k, v in filters.items()]
        return self._request(
            "PATCH",
            f"/rest/v1/{table}",
            params=params,
            json_body=payload,
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra_headers={"Prefer": "return=representation"},
        )

    def delete(
        self,
        table: str,
        filters: dict[str, Any],
        *,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        params = [(k, str(v)) for k, v in filters.items()]
        return self._request(
            "DELETE",
            f"/rest/v1/{table}",
            params=params,
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra_headers={"Prefer": "return=representation"},
        )

    def rpc(
        self,
        fn_name: str,
        args: dict[str, Any] | None = None,
        *,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        return self._request(
            "POST",
            f"/rest/v1/rpc/{fn_name}",
            json_body=args or {},
            bearer_token=bearer_token,
            use_service_role=use_service_role,
        )

    def auth_user(self, bearer_token: str) -> dict[str, Any]:
        return self._request("GET", "/auth/v1/user", bearer_token=bearer_token)

    def auth_sign_in_password(self, email: str, password: str) -> dict[str, Any]:
        return self._request(
            "POST",
            "/auth/v1/token",
            params={"grant_type": "password"},
            json_body={"email": email, "password": password},
        )

    def auth_sign_up(self, email: str, password: str, data: dict[str, Any] | None = None) -> dict[str, Any]:
        body: dict[str, Any] = {"email": email, "password": password}
        if data:
            body["data"] = data
        return self._request("POST", "/auth/v1/signup", json_body=body)

    def auth_recover(self, email: str, redirect_to: str | None = None) -> Any:
        params = {"redirect_to": redirect_to} if redirect_to else None
        return self._request("POST", "/auth/v1/recover", params=params, json_body={"email": email})

    def auth_oauth_url(
        self,
        provider: str = "google",
        *,
        redirect_to: str | None = None,
        code_challenge: str | None = None,
        code_challenge_method: str = "S256",
    ) -> str:
        params: dict[str, str] = {"provider": provider}
        if redirect_to:
            params["redirect_to"] = redirect_to
        if code_challenge:
            params["code_challenge"] = code_challenge
            params["code_challenge_method"] = code_challenge_method
        return f"{self.url}/auth/v1/authorize?{urlencode(params)}"

    def auth_exchange_pkce_code(self, auth_code: str, code_verifier: str) -> dict[str, Any]:
        return self._request(
            "POST",
            "/auth/v1/token",
            params={"grant_type": "pkce"},
            json_body={"auth_code": auth_code, "code_verifier": code_verifier},
        )

    def auth_sign_in_id_token(
        self,
        provider: str,
        id_token: str,
        access_token: str | None = None,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {"provider": provider, "id_token": id_token}
        if access_token:
            body["access_token"] = access_token
        return self._request(
            "POST",
            "/auth/v1/token",
            params={"grant_type": "id_token"},
            json_body=body,
        )

    def auth_refresh_token(self, refresh_token: str) -> dict[str, Any]:
        return self._request(
            "POST",
            "/auth/v1/token",
            params={"grant_type": "refresh_token"},
            json_body={"refresh_token": refresh_token},
        )

    def auth_sign_out(self, bearer_token: str) -> Any:
        return self._request("POST", "/auth/v1/logout", bearer_token=bearer_token)

    def auth_admin_delete_user(self, user_id: str) -> Any:
        return self._request("DELETE", f"/auth/v1/admin/users/{user_id}", use_service_role=True)

    def auth_admin_update_user(self, user_id: str, attributes: dict[str, Any]) -> Any:
        return self._request(
            "PUT",
            f"/auth/v1/admin/users/{user_id}",
            json_body=attributes,
            use_service_role=True,
        )

    def auth_admin_create_user(
        self,
        email: str,
        password: str,
        *,
        user_metadata: dict[str, Any] | None = None,
        email_confirm: bool = True,
    ) -> dict[str, Any]:
        return self._request(
            "POST",
            "/auth/v1/admin/users",
            json_body={
                "email": email,
                "password": password,
                "email_confirm": email_confirm,
                "user_metadata": user_metadata or {},
            },
            use_service_role=True,
        )

    def storage_upload(
        self,
        bucket: str,
        path: str,
        data: bytes,
        *,
        content_type: str = "application/octet-stream",
        cache_control: str = "31536000",
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> Any:
        headers = self._headers(
            bearer_token=bearer_token,
            use_service_role=use_service_role,
            extra={
                "Content-Type": content_type,
                "Cache-Control": f"max-age={cache_control}",
                "x-upsert": "true",
            },
        )
        full_url = f"{self.url}/storage/v1/object/{bucket}/{path}"
        with httpx.Client(timeout=self.timeout) as client:
            resp = client.post(full_url, content=data, headers=headers)
        if resp.status_code >= 400:
            raise SupabaseError(resp.text or "Storage upload failed", status_code=resp.status_code)
        return resp.json() if resp.content else {"Key": f"{bucket}/{path}"}

    def storage_create_signed_url(
        self,
        bucket: str,
        path: str,
        expires_in: int = 315360000,
        *,
        bearer_token: str | None = None,
        use_service_role: bool = False,
    ) -> str:
        res = self._request(
            "POST",
            f"/storage/v1/object/sign/{bucket}/{path}",
            json_body={"expiresIn": expires_in},
            bearer_token=bearer_token,
            use_service_role=use_service_role,
        )
        signed_path = (res or {}).get("signedURL") or ""
        if signed_path.startswith("http"):
            return signed_path
        return f"{self.url}/storage/v1{signed_path}"

    def storage_list(
        self,
        bucket: str,
        prefix: str = "",
        *,
        limit: int = 1000,
        use_service_role: bool = False,
    ) -> list[dict[str, Any]]:
        res = self._request(
            "POST",
            f"/storage/v1/object/list/{bucket}",
            json_body={"prefix": prefix, "limit": limit},
            use_service_role=use_service_role,
        )
        return res if isinstance(res, list) else []

    def storage_remove(
        self,
        bucket: str,
        paths: list[str],
        *,
        use_service_role: bool = False,
    ) -> Any:
        return self._request(
            "DELETE",
            f"/storage/v1/object/{bucket}",
            json_body={"prefixes": paths},
            use_service_role=use_service_role,
        )

    def fetch_edge_function(self, fn_name: str, params: dict[str, Any] | None = None) -> httpx.Response:
        headers = self._headers()
        with httpx.Client(timeout=self.timeout) as client:
            return client.get(f"{self.url}/functions/v1/{fn_name}", params=params, headers=headers)

    @classmethod
    def from_settings(cls, settings: Settings) -> "SupabaseClient":
        return cls(
            url=settings.supabase_url,
            anon_key=settings.supabase_anon_key,
            service_role_key=settings.supabase_service_role_key,
        )
