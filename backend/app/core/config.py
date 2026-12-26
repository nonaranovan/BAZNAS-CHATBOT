from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    app_env: str = "development"
    app_name: str = "BAZNAS AI Assistant API"
    api_prefix: str = "/api"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    ollama_base_url: str = "http://127.0.0.1:11434"
    ollama_model: str = "qwen2.5:7b"
    ollama_timeout_seconds: int = 120

    # DB operasional Runtime (fondasi M3; SQLite untuk dev, PostgreSQL menyusul)
    database_url: str = "sqlite:///./data/runtime.db"

    # Integrasi Core/CRM (belum diaktifkan; diisi pada M0/M1)
    core_api_base_url: str = ""
    core_kb_api_key: str = ""
    core_log_api_key: str = ""
    core_registration_api_key: str = ""
    core_webhook_secret: str = ""
    official_link_hosts: str = ""
    kb_sync_interval_seconds: int = 300
    kb_soft_stale_seconds: int = 86_400
    kb_hard_stale_seconds: int = 604_800
    log_outbox_retention_days: int = 7
    log_outbox_max_events: int = 50_000
    log_include_prompt_excerpt: bool = False
    ops_metrics_token: str = ""

    # Login Google, sesi, dan persetujuan (belum diaktifkan; M3)
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = ""
    auth_google_enabled: bool = False
    session_secret: str = ""
    consent_policy_version: str = "privasi-2026-12-25"
    session_idle_days: int = 7
    session_max_days: int = 30
    oauth_state_ttl_seconds: int = 600

    # Fallback darurat sebelum config Core tersinkron
    gold_price_per_gram: int = 1_550_000

    admin_whatsapp_label: str = "+62 811-4440-1234 (Layanan Amil BAZNAS Kota Makassar)"
    admin_whatsapp_url: str = "https://wa.me/6281144401234?text=Assalamu%27alaikum%2C%20saya%20ingin%20berkonsultasi%20dengan%20Admin%20BAZNAS%20Kota%20Makassar."
    admin_email: str = "layanan@baznasmakassar.id"
    admin_office_address: str = "Jl. Teduh Bersinar No. 5, Gunung Sari, Rappocini, Kota Makassar 90221"
    admin_office_hours: str = "Senin-Jumat, 08.00-16.00 WITA"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origin_list(self) -> List[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def official_link_host_list(self) -> List[str]:
        return [h.strip().lower() for h in self.official_link_hosts.split(",") if h.strip()]


settings = Settings()
