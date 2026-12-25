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

    chroma_persist_dir: str = "./data/chroma"
    chroma_collection: str = "baznas_knowledge"

    database_url: str = "sqlite+aiosqlite:///./data/app.db"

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


settings = Settings()
