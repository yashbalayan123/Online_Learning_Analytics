from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Online Learning Time Analytics"
    database_url: str = "sqlite:///./learning_analytics.db"
    debug: bool = True

    model_config = ConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
