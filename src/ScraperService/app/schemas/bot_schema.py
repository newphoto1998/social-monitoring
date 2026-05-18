from pydantic import BaseModel

class BotStartRequest(BaseModel):
    bot_id: int
    platform: str
    end_time: str
    mode: str
    url: str
    word: str
    post_limit: int
