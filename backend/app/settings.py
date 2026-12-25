# Copyright 2026 Earwood
"""Server settings read from environment variables."""

import os
from dataclasses import dataclass

DEFAULT_HOST = "127.0.0.1"
DEFAULT_PORT = 8787
DEFAULT_ALLOWED_HOSTS = ("guitarwood.onrender.com", "localhost", "127.0.0.1", "0.0.0.0")
DEFAULT_SUBMISSIONS_PER_HOUR = 60


@dataclass(frozen=True)
class Settings:
    host: str = DEFAULT_HOST
    port: int = DEFAULT_PORT
    allowed_hosts: tuple[str, ...] = DEFAULT_ALLOWED_HOSTS
    submissions_per_hour: int = DEFAULT_SUBMISSIONS_PER_HOUR

    @classmethod
    def from_environment(cls) -> "Settings":
        """Read HOST, PORT, ALLOWED_HOSTS and SUBMISSIONS_PER_HOUR.

        :return: the settings, with defaults for unset variables.
        :raises ValueError: when PORT or SUBMISSIONS_PER_HOUR is not a positive
            whole number.
        """
        hosts = os.environ.get("ALLOWED_HOSTS")
        return cls(
            host=os.environ.get("HOST", DEFAULT_HOST),
            port=_positive_number("PORT", DEFAULT_PORT),
            allowed_hosts=(
                tuple(name.strip() for name in hosts.split(","))
                if hosts
                else DEFAULT_ALLOWED_HOSTS
            ),
            submissions_per_hour=_positive_number(
                "SUBMISSIONS_PER_HOUR", DEFAULT_SUBMISSIONS_PER_HOUR
            ),
        )


def _positive_number(name: str, default: int) -> int:
    value = os.environ.get(name)
    if value is None:
        return default
    if not value.isdigit() or int(value) < 1:
        raise ValueError(f"{name} must be a positive whole number")
    return int(value)
