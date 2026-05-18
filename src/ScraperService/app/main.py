from fastapi import FastAPI, BackgroundTasks
from app.crawlers.pantip.pantip_scraper import run_pantip_crawler
from app.crawlers.facebook.URL.facebook_url_scraper import run_facebook_crawler
from app.crawlers.facebook.KEYWORD.facebook_keyword_scraper import run_facebook_keyword_crawler
from app.schemas.bot_schema import BotStartRequest
import datetime
from deep_translator import GoogleTranslator
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer


app = FastAPI()

# URL ของ C# API (ถ้าขึ้น Server จริงให้เปลี่ยน localhost เป็น IP Server)
CSHARP_API_URL = "https://localhost:7097/api/Bot/progress"
stop_signals = {}

BOT_MAPPING = {
    "PANTIP": run_pantip_crawler,
    "FACEBOOK_TARGET": run_facebook_crawler,
    "FACEBOOK_KEYWORD": run_facebook_keyword_crawler,
    # "INSTAGRAM": run_ig_crawler (ถ้าเพิ่มในอนาคต)
}
@app.get("/")
def read_root():
    return {"status": "FastAPI is running"}



# @app.post("/start-scraper")
# async def start_bot(request:BotStartRequest, background_tasks: BackgroundTasks):
#     bot_id = request.bot_id
#     url = request.url
#     platform = request.platform
#     end_time = request.end_time
#     post_limit = request.post_limit
#     mode = request.mode
#     word = request.word

#     background_tasks.add_task(execute_scraping, bot_id,platform,end_time,mode, url,word, post_limit)
#     return {"message": f"Bot {bot_id} started scraping {url}"}

@app.post("/start-scraper")
async def start_bot(request: BotStartRequest): # 1. เอา BackgroundTasks ออก
    bot_id = request.bot_id
    url = request.url
    platform = request.platform
    end_time = request.end_time
    post_limit = request.post_limit
    mode = request.mode
    word = request.word

    print(f"📥 Received request for Bot {bot_id}. Processing...")

    try:
        execute_scraping(bot_id, platform, end_time, mode, url, word, post_limit)
        return {"message": f"Bot {bot_id} finished scraping successfully"}
    except Exception as e:
        return {"message": f"Bot {bot_id} failed", "error": str(e)}


@app.post("/stop_bot/{bot_id}")
async def stop_bot_api(bot_id: int):
    stop_signals[bot_id] = True # จดไว้ว่าบอทตัวนี้ต้องหยุด
    return {"status": "ok"}

def execute_scraping(bot_id: int,platform: str,end_time: str,mode: str, url: str , word: str, post_limit: int):
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    stop_signals[bot_id] = False
    
    print(f"\n{'*'*20} EXECUTING SCRAPER {'*'*20}")
    print(f"Timestamp : {now}")
    print(f"Bot ID    : {bot_id}")
    print(f"Platform  : {platform}")
    print(f"Mode      : {mode}")
    print(f"Search    : {word if mode == 'Keyword' else url}")
    print(f"End Time  : {end_time}")
    print(f"{'-'*57}")
    print(f"Status    : Running crawler...")
    
    try:
        if platform == "PANTIP":
            run_pantip_crawler(bot_id, url, end_time, post_limit, CSHARP_API_URL,stop_signals)
        elif (platform  == "FACEBOOK") and (mode == "TARGET"):
            run_facebook_crawler(bot_id, url, end_time,post_limit, CSHARP_API_URL,stop_signals)
        elif (platform  == "FACEBOOK" ) and (mode == "KEYWORD"):
            run_facebook_keyword_crawler(bot_id, word, end_time, post_limit, CSHARP_API_URL,stop_signals)
        print(f"Result    : Success ✅")
    except Exception as e:
        print(f"Result    : Failed ❌")
        print(f"Error     : {str(e)}")
    