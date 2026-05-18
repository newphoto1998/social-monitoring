import requests
import time
import os
import re
from datetime import datetime
from bs4 import BeautifulSoup
import pandas as pd
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support import expected_conditions as EC
import pickle
from datetime import datetime, timedelta
import urllib3
import random
import emoji
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)
from selenium.webdriver.common.action_chains import ActionChains
from deep_translator import GoogleTranslator
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
from app.utils.sentiment_utils import prepare_for_vader

vader_analyzer = SentimentIntensityAnalyzer()

custom_lexicon = {
    # อัปเดต Emoji (ต้องมีเครื่องหมาย : หน้าหลังตามรูปแบบของ emoji.demojize)
    ':smirking_face:': -2.5,       # 😏 หน้าแสยะยิ้ม/ประชด
    ':disappointed_face:': -2.5,   # 😞 หน้าผิดหวัง
    ':rolling_on_the_floor_laughing:': 2.0, # 🤣 ขำกลิ้ง
    ':loudly_crying_face:': -2.0,  # 😭 ร้องไห้หนักมาก
    ':clown_face:': -2.0,          # 🤡 ตัวตลก (มักใช้แซะ)
    
    # ปรับน้ำหนักคำภาษาอังกฤษจากการแปล
    'comfortable': 0.1,  # ลดความบวกลง สำหรับเคสประชด
    'trouble': -2.5,     # เพิ่มความลบ
    'die': -3.5,         # ให้คำว่าตาย/ตุย ลบหนักๆ
    'holiday': 2.0,      # วันหยุด = พลังบวก!
    'tomorrow': 0.5      # พรุ่งนี้ (ถ้าแปลจาก พน)
}
vader_analyzer.lexicon.update(custom_lexicon)
translator = GoogleTranslator(source='th', target='en')
vader_analyzer = SentimentIntensityAnalyzer()

# --- ฟังก์ชันแปลงวันที่เดิมของคุณ ---
def convert_fb_time_to_datetime(fb_time_str):
    now = datetime.now()
    # 1. ทำความสะอาดข้อความ
    text = fb_time_str.replace('·', '').replace('น.', '').strip()
    
    # Mapping
    thai_months = {
        "มกราคม": 1, "กุมภาพันธ์": 2, "มีนาคม": 3, "เมษายน": 4,
        "พฤษภาคม": 5, "มิถุนายน": 6, "กรกฎาคม": 7, "สิงหาคม": 8,
        "กันยายน": 9, "ตุลาคม": 10, "พฤศจิกายน": 11, "ธันวาคม": 12
    }

    thai_numbers = {
        'หนึ่ง': '1', 'สอง': '2', 'สาม': '3', 'สี่': '4', 'ห้า': '5',
        'หก': '6', 'เจ็ด': '7', 'แปด': '8', 'เก้า': '9', 'สิบ': '10'
    }

    # 2. แปลงคำอ่านไทยเป็นตัวเลขก่อน
    modified_text = text
    for word, num_val in thai_numbers.items():
        modified_text = modified_text.replace(word, num_val)

    try:
        # --- แบบที่ 1: วินาที / นาที / ชม / วัน / สัปดาห์ ---
        units = ['วินาที', 'นาที', 'ชั่วโมง', 'วัน', 'สัปดาห์']
        if any(unit in text for unit in units):
            # ✅ ใช้ modified_text ในการหาตัวเลข เพื่อให้เจอ "1" จากคำว่า "หนึ่ง"
            match = re.search(r'(\d+)', modified_text)
            num = int(match.group(1)) if match else 1
            
            if any(u in text for u in ['วินาที', 'ไม่กี่วินาที']):
                dt = now - timedelta(seconds=num)
            elif 'นาที' in text:
                dt = now - timedelta(minutes=num)
            elif 'ชั่วโมง' in text:
                dt = now - timedelta(hours=num)
            elif 'วัน' in text:
                dt = now - timedelta(days=num)
            elif 'สัปดาห์' in text:
                dt = now - timedelta(weeks=num)
            
            return dt.strftime('%Y-%m-%d %H:%M')

        # --- แบบที่ 2: ระบุวันที่ (เช่น 16 กุมภาพันธ์ เวลา 13:07) ---
        elif 'เวลา' in text:
            parts = re.search(r'(\d+)\s+([ก-๙]+)\s+เวลา\s+(\d+:\d+)', text)
            if parts:
                day = int(parts.group(1))
                month_name = parts.group(2)
                time_str = parts.group(3)
                month = thai_months.get(month_name, now.month)
                
                year = now.year
                if month > now.month:
                    year -= 1
                
                return f"{year}-{month:02d}-{day:02d} {time_str}"

        # --- แบบที่ 3: กรณี "เมื่อวานนี้" (แถมให้) ---
        elif 'เมื่อวาน' in text:
            dt = now - timedelta(days=1)
            # ถ้ามีเวลาด้วย เช่น "เมื่อวานนี้ เวลา 10:00"
            time_match = re.search(r'(\d+:\d+)', text)
            time_part = time_match.group(1) if time_match else now.strftime('%H:%M')
            return f"{dt.strftime('%Y-%m-%d')} {time_part}"

        return "1900-01-01 00:00"

    except Exception as e:
        print(f"⚠️ Error parsing time ({text}): {e}")
        return "1900-01-01 00:00"


def convert_fb_metrics_to_int(text):
    if not text:
        return 0
    
    # ลบช่องว่างและทำความสะอาดข้อความ
    text = str(text).replace(',', '').strip()
    
    # สร้าง Mapping หน่วยภาษาไทยและภาษาอังกฤษ
    units = {
        'พัน': 1000,
        'หมื่น': 10000,
        'แสน': 100000,
        'ล้าน': 1000000,
        'k': 1000,
        'm': 1000000
    }
    
    try:
        # ใช้ Regex ดึงตัวเลขและหน่วยแยกออกจากกัน
        # รองรับทั้งแบบ 1.2 พัน หรือ 1.2พัน (ติดกันหรือไม่ติดกันก็ได้)
        match = re.search(r"(\d+\.?\d*)\s*([ก-๙a-zA-Z]*)", text)
        
        if match:
            number = float(match.group(1))
            unit_text = match.group(2).lower()
            
            # ถ้ามีหน่วย ให้คูณตามหน่วยนั้น
            if unit_text in units:
                return int(number * units[unit_text])
            
            # ถ้าไม่มีหน่วย (เป็นตัวเลขล้วน) ให้คืนค่าตัวเลขนั้นเลย
            return int(number)
            
    except Exception as e:
        print(f"⚠️ แปลงหน่วยพลาด ({text}): {e}")
        
    return 0

def save_bulk_to_csharp(bot_id, platform, data_list):
    url = "https://localhost:7097/api/Bot/save-bulk"
    
    payload = {
        "botId": int(bot_id),
        "platform": platform,
        "posts": data_list 
    }
    
    try:
        response = requests.post(url, json=payload, verify=False)
        if response.status_code == 200:
            print(f"Successfully saved {len(data_list)} posts.")
    except Exception as e:
        print(f"Error: {e}")


# --- ฟังก์ชันหลักที่จะถูกเรียกจาก FastAPI ---
def run_facebook_crawler(bot_id, target_url,end_time,post_limit,csharp_api_url,stop_signals):
    # 1. แจ้ง C# ว่าเริ่มทำงาน

    send_progress_to_api(bot_id, "เริ่มทำงานของ Facebook URL Crawler", csharp_api_url)


    # username = "phachrphlfxngsmuthr@gmail.com"
    # password = "P@ssw0rd_99!"
    username = "zxcvax2003@gmail.com"
    password = "newP@ssw0rd"

    options = Options()

    options.add_argument(r"--user-data-dir=D:\facebook_bot_profile") 
    options.add_argument(r"--profile-directory=Default")

    options.add_experimental_option("excludeSwitches", ["enable-automation"])
    options.add_experimental_option('useAutomationExtension', False)
    options.add_argument("--disable-blink-features=AutomationControlled")
    
    driver = webdriver.Chrome(options=options)
  

    try:
        
        #2. เข้าหน้าหลัก Facebook เพื่อเตรียมใส่คุกกี้หรือ Login

        send_progress_to_api(bot_id, "เปิดเบราว์เซอร์ Chrome", csharp_api_url)
        # driver.get("https://www.facebook.com/")
        # time.sleep(3)
        is_logged_in = False
        try:
            driver.find_element(By.NAME, 'email')
            print("📌 ยังไม่ได้ Login กำลังเริ่มขั้นตอนเข้าสู่ระบบ...")
        except:
            print("✅ พบ Session เดิม! เข้าหน้า Facebook ได้ทันทีโดยไม่ต้อง Login")
            is_logged_in = True

        if not is_logged_in:
            for i in range(10):
                try:
                    print(f"🔄 พยายาม Login รอบที่ {i+1}")
                    send_progress_to_api(bot_id, f"พยายามเข้าสู่ระบบ (รอบที่ {i+1})", csharp_api_url)
                        
                    # สุ่มเวลารอให้เหมือนคนคิดก่อนพิมพ์
                    time.sleep(random.uniform(2, 4)) 
                        
                    email_field = driver.find_element(By.NAME, 'email')
                        # ค่อยๆ พิมพ์ทีละตัว (Optional: ถ้าอยากเนียนสุดๆ)
                    for char in username:
                        email_field.send_keys(char)
                        time.sleep(random.uniform(0.1, 0.3))
                        
                    pass_field = driver.find_element(By.NAME, 'pass')
                    for char in password:
                        pass_field.send_keys(char)
                        time.sleep(random.uniform(0.1, 0.3))
                        
                    time.sleep(1)
                    pass_field.send_keys(Keys.ENTER)
                        
                    # รอการเปลี่ยนหน้า (เช็ค URL หรือ Element สำคัญ)
                    time.sleep(7) 
                    if "login" not in driver.current_url.lower() and "checkpoint" not in driver.current_url.lower():
                        print('✅ Login complete')
                        send_progress_to_api(bot_id, "เข้าสู่ระบบสำเร็จ", csharp_api_url)
                        break
                    elif "checkpoint" in driver.current_url.lower():
                        print('⚠️ ติดด่านยืนยันตัวตน (Checkpoint)! กรุณาจัดการในหน้าจอ')
                        send_progress_to_api(bot_id, "ติดด่านยืนยันตัวตน", csharp_api_url)
                        # อาจจะสั่งให้บอทหยุดรอ เพื่อให้เรากดมือในหน้าต่างนั้น
                        time.sleep(60) 
                            
                except Exception as e:
                    print(f"❌ รอบที่ {i+1} พลาด: {e}")
                    if i == 9: print("หมดความพยายาม")

        # --- ส่วนของการกด Skip (เช่น "ไม่ใช่ตอนนี้" หรือ "จดจำรหัสผ่าน") ---
        # for i in range(5):
        #     try:
        #         time.sleep(3)
        #         # พยายามหาปุ่มที่น่าจะเป็นการปฏิเสธ (เช่น Not Now, ไม่ใช่ตอนนี้)
        #         # Facebook มักใช้คำว่า "Not Now" หรือ "ไม่ใช่ตอนนี้"
        #         skip_btns = driver.find_elements(By.XPATH, "//*[contains(text(), 'ไม่ใช่ตอนนี้') or contains(text(), 'Not Now')]")
        #         if skip_btns:
        #             skip_btns[0].click()
        #             print('✅ Skip complete')
        #             break
        #     except:
        #         pass


        # 1. เดินทางไปหน้าเพจเป้าหมาย
        print(f"🎯 กำลังไปที่: {target_url}")
        send_progress_to_api(bot_id, f"กำลังเข้าไปที่เพจ: {target_url}", csharp_api_url)
        driver.get(target_url)
        time.sleep(5) # รอให้หน้าเพจโหลดเบื้องต้น

        results = []
        threshold = 5
        limit_date = datetime.strptime(end_time, "%Y-%m-%dT%H:%M:%S")
        limit_post = post_limit  # ดึงจำนวนโพสต์ตามที่กำหนด
        count = 0
        isRun = True
        count_post = 0
        seen_post_urls = set() 
        max_no_new_posts_limit = 5
        consecutive_no_new_posts = 0

        try:
            wait = WebDriverWait(driver, 10)
            page_name_elem = wait.until(EC.presence_of_element_located((By.XPATH, "//h1")))
            
            raw_text = page_name_elem.text
            fanpage_name = raw_text.split('\n')[0].strip()
            
            if not fanpage_name:
                fanpage_name = page_name_elem.get_attribute("textContent").strip().split('\n')[0]
                
            print(f"📢 กำลังเก็บข้อมูลจากเพจ: {fanpage_name}")
        except Exception as e:
            fanpage_name = "ไม่พบชื่อเพจ"
            print(f"⚠️ ดึงชื่อเพจไม่ได้: {e}")


        while isRun:
               
            if stop_signals.get(bot_id) == True:
                print(f"🛑 Bot {bot_id}: สั่งหยุดทำงาน (While Loop)")
                isRun = False
                break

            # 1. ดึง Elements ของโพสต์ทั้งหมดที่มีในจอ
            all_posts = driver.find_elements(By.CSS_SELECTOR, 'div[data-pagelet^="TimelineFeedUnit_"]')
            new_posts_found_this_scroll = 0 
            found_new_in_round = False

            for index, post in enumerate(all_posts):
                if stop_signals.get(bot_id) == True:
                    isRun = False
                    break
                try:
                    # --- ขั้นตอนที่ 1: หา URL เพื่อเช็คซ้ำ (Deduplication) ---
                    post_link = "N/A"
                    anchors = post.find_elements(By.TAG_NAME, 'a')
                    for a in anchors:
                        href = a.get_attribute('href')
                        if href and any(p in href for p in ["/posts/", "/videos/", "/reels/", "/reel/", "permalink", "story_fbid"]):
                            # ลบ Parameter ส่วนเกินออก (เช่น ?__cft__...) เพื่อให้ URL นิ่ง
                            post_link = href.split('?')[0] if '?' in href else href
                            break
                    
                    # ถ้าหา URL ไม่เจอ ให้ใช้ข้อความบางส่วนทำเป็น Key สำรอง

                    raw_text = post.text
                    if not raw_text or len(raw_text) < 15: continue
                    
                    # ✅ ปรับ Key ให้แม่นยำขึ้น (ใช้ Text 100 ตัวแรก + ความยาว)
                    clean_text = "".join(raw_text.split())[:100]
                    unique_key = post_link if post_link != "N/A" else f"ID_{clean_text}_{len(raw_text)}"

                    # --- 2. ดักซ้ำใน Memory (กันบอทวนกลับไปข้างบน) ---
                    if unique_key in seen_post_urls:
                        continue

                    # ถ้าเป็นของใหม่ "ค่อยเลื่อน" มากลางจอ
                    driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", post)
                    time.sleep(0.5)
                    
                    seen_post_urls.add(unique_key)

                    # --- ขั้นตอนที่ 2: เริ่มประมวลผลข้อมูลใหม่ ---
                    lines = raw_text.split('\n')
                    title = "ไม่พบหัวข้อ"
                    post_time = ""
                    likes, comments, shares = 0, 0, 0

                    # ดึงเวลา และ Title
                    found_anchor = False
                    for i, line in enumerate(lines):
                        # ตรวจจับเวลา
                        if "·" in line or any(t in line for t in ["นาที", "ชั่วโมง", "วัน", "สัปดาห์", "เมื่อวาน"]):
                            post_time = line.replace('·', '').strip()
                            if post_time == "" and i > 0:
                                post_time = lines[i-1].strip()
                            
                            # หาหัวข้อโพส
                            for j in range(i + 1, len(lines)):
                                potential_title = lines[j].strip()
                                if potential_title and potential_title != "·" and not potential_title.startswith("+"):
                                    title = potential_title.replace('... ดูเพิ่มเติม', '').strip()
                                    found_anchor = True
                                    break
                        if found_anchor: break

                    if not post_time: continue 

                     # --- ดึงสถิติยอดการตอบสนอง ---
                    # print(lines)
                    view = 0
                    is_video_content = False

                    if 'post_link' in locals() or 'post_link' in globals():
                        link_lower = post_link.lower()
                        is_video_content = any(word in link_lower for word in ["videos", "reels", "reel", "video.php"])

                    likes, comments, shares = 0, 0, 0
                    print(lines)

                    for i, line in enumerate(lines):
                        if any(k in line for k in ["ความรู้สึกทั้งหมด", "All reaction"]):
                            metrics = []
                            start_scan_idx = i + 1
                            for j in range(start_scan_idx, len(lines)):
                                val = lines[j].strip()
                                if any(c.isdigit() for c in val):
                                    if not metrics or val != metrics[-1]:
                                        metrics.append(val)
                                getViewIndex = 4 if is_video_content else 3
                                if len(metrics) >= getViewIndex or any(k in val for k in ["ถูกใจ", "แชร์", "Like", "Share"]):
                                    break
                            likes = convert_fb_metrics_to_int(metrics[0]) if len(metrics) > 0 else 0
                            comments = convert_fb_metrics_to_int(metrics[1]) if len(metrics) > 1 else 0
                            shares = convert_fb_metrics_to_int(metrics[2]) if len(metrics) > 2 else 0
                            if is_video_content:
                                view = convert_fb_metrics_to_int(metrics[3]) if len(metrics) > 3 else 0

                                if view == 0:
                                    # วนลูปหาในบรรทัดแถวนั้นอีกครั้งโดยใช้ Keyword
                                    for j in range(start_scan_idx, min(start_scan_idx + 15, len(lines))):
                                        val = lines[j].strip()
                                        if any(k in val for k in ["ดู", "ครั้ง", "view", "Views"]):
                                            # ป้องกันการไปดึงบรรทัด "แชร์ X ครั้ง" มาเป็น View
                                            if "แชร์" not in val and "Share" not in val:
                                                view = convert_fb_metrics_to_int(val)
                                                if view > 0: break # เจอแล้วออกเลย
                            
                            break
                     # หายอดไลค์แบบละเอียด 
                    try:
                        like_display = post.find_element(By.XPATH, ".//span[contains(text(), 'พัน') or contains(text(), 'หมื่น') or contains(text(), 'แสน') or contains(text(), 'ล้าน')]")
                        # 2. สั่งให้เมาส์ไปวาง (Hover)
                        actions = ActionChains(driver)
                        actions.move_to_element(like_display).perform()
                        time.sleep(0.8) # รอ Tooltip โหลดแว็บหนึ่ง

                        # 3. ค้นหาเลขจาก Tooltip ที่โผล่ขึ้นมา (ปกติ Tooltip จะอยู่นอกโครงสร้างโพสต์ แต่อยู่ท้าย Body)
                        tooltip = driver.find_element(By.XPATH, "//div[@role='tooltip']//span")
                        full_text = tooltip.text # จะได้ "5,588 รายการเพิ่มเติม..."
                        
                        match = re.search(r"(\d{1,3}(,\d{3})*)", full_text)
                        if match:
                            likes = int(match.group(1).replace(',', ''))
                            print(f"✅ ได้ยอดไลก์จาก Tooltip: {likes}")
                    except:
                        pass

                    # --- ดึงข้อมูล Media (เก็บทุกรูป + วิดีโอ) ---
                    post_media_list = []

                   

                    # ส่ง API รายโพสต์
                    # if count_post % 5 == 0:
                    #     print(f"ดูดได้ {count_post} โพสต์แล้ว)")
                    #     progress_msg = f"ดูดได้ {count_post} โพสต์แล้ว"
                    #     try:
                    #         payload = {
                    #                         "botId": int(bot_id),
                    #                         "progress": progress_msg,
                    #                         "isRunning": True,
                    #                         "isSuccess": False,
                    #                         "currentTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")

                    #                     }
                    #         response = requests.post(csharp_api_url, json=payload, verify=False, timeout=10)
                    #         print(f"Status Code: {response.status_code}") # เช็คว่าได้ 200 หรือไม่
                    #     except Exception as e:
                    #         print(f"ส่งข้อมูลไม่สำเร็จ: {e}")
                   
                                      
                    formatted_time_str = convert_fb_time_to_datetime(post_time)
                    post_datetime_obj = datetime.strptime(formatted_time_str, "%Y-%m-%d %H:%M")

                    # ตรวจสอบว่าโพสต์นี้มีอยู่ในระบบแล้วหรือไม่ (เช็คจาก C# API)
                    is_existing = False
                    try:
                        nurl = csharp_api_url.replace("/progress", "/check-url")
                        check_res = requests.get(f"{nurl}?url={post_link}", verify=False, timeout=5)
                        if check_res.status_code == 200:
                            is_existing = check_res.json().get('exists', False)
                            if not is_existing :
                                try:
                                    is_video_content = any(word in post_link for word in ["videos", "reels", "reel"])
                                    if is_video_content:
                                            post_media_list.append({
                                                "type": "VIDEO",
                                                "url": post_link
                                            })
                                    else:
                                        # 2. หารูปภาพทั้งหมดในโพสต์นั้น
                                        images = post.find_elements(By.TAG_NAME, 'img')
                                        for img in images:
                                            img_url = img.get_attribute('src')
                                            width = img.get_attribute('width')
                                            
                                            # เช็คเงื่อนไข: เป็นรูปจาก FB และขนาดใหญ่พอ (ไม่ใช่รูปโปรไฟล์หรือไอคอน)
                                            if img_url and "scontent" in img_url:
                                                if width and int(width) > 200:
                                                    post_media_list.append({
                                                        "type": "IMAGE",
                                                        "url": img_url
                                                    })
                                except Exception as e:
                                    print(f"Error media extraction: {e}")
                                
                    except:
                        is_existing = False # ถ้าเช็คไม่เจอ ให้ถือว่าเป็นโพสต์ใหม่ไปก่อน

                     # 1. ดึงจำนวนคอมเมนต์จากหน้าฟีดก่อน (ใช้ฟังก์ชันข้างบน)
                    comments_count = get_total_comments_from_feed(post)
                    comments_data = []
                    if not is_existing:
                        count_post += 1
                        print(f"✨ โพสต์ใหม่ ({count_post}/{limit_post}): {title}")
                        # ดึงคอมเมนต์เฉพาะโพสต์ใหม่
                        if comments_count > 0:
                            print(f"💬 พบ {comments_count} คอมเมนต์ กำลังเปิดดู...")
                            comments_data = extract_comments_simple(post, driver)
                        else :
                            print("😶 โพสต์นี้ไม่มีคอมเมนต์ (0) ข้ามการเปิด Popup")
                            comments_data = []
                        
                        if count % 5 == 0:
                            send_progress_to_api(bot_id, f"ดูดได้ {count_post} โพสต์แล้ว", csharp_api_url)
                    else:
                        print(f"🔄 โพสต์เดิม (อัปเดตยอด): {title}")
                        send_progress_to_api(bot_id, f"🔄 โพสต์เดิม (อัปเดตยอด): {title}", csharp_api_url)

                    post_data ={
                        'TopicName': title,
                        'ContentText': title,
                        'AuthorName': fanpage_name,
                        'PostUrl': post_link,
                        'LikeCount': likes,
                        'CommentCount': comments,
                        'ShareCount': shares,
                        'SaveCount': 0,
                        'ViewCount': view,
                        'PostDate': datetime.strptime(formatted_time_str, "%Y-%m-%d %H:%M").isoformat() if formatted_time_str else None,
                        'MediaItems': post_media_list,
                        'Comments': comments_data  
                    }
                    
                    results.append(post_data)
                    # seen_post_urls.add(unique_key)
                    # new_posts_found_this_scroll += 1
                    found_new_in_round = True

                    # if not is_existing:
                    #     count_post += 1
                    #     print(f"✨ โพสต์ใหม่ ({count_post}/{limit_post}): {title}")
                    #     if count % 5 == 0:
                    #         send_progress_to_api(bot_id, f"ดูดได้ {count_post} โพสต์แล้ว", csharp_api_url)
                    # else:
                    #     print(f"🔄 โพสต์เดิม (อัปเดตยอด): {title}")
                    #     send_progress_to_api(bot_id, f"🔄 โพสต์เดิม (อัปเดตยอด): {title}", csharp_api_url)


                    if count_post >= limit_post:
                        print(f"🛑 หยุดทำงาน: เก็บครบจำนวน {limit_post} โพสต์แล้ว")
                        isRun = False
                        break

                    if limit_date > post_datetime_obj:
                        count += 1
                        print(f"⚠️ พบโพสต์เก่าเกินกำหนด: {formatted_time_str} ({count}/{threshold})")
                        # seen_post_urls.add(unique_key) 
                        if count >= threshold:
                            isRun = False
                            break
                        continue
                    else:
                        count = 0 # เจอโพสต์ใหม่ที่สดกว่าเกณฑ์ รีเซ็ตตัวนับ

                    print(f"✅ โพสต์ที่ {count_post}: {title[:40]}... | 👍 {likes} | 🔗 {post_link} | ยอดดู : {view} | วันที่โพสต์: {formatted_time_str}")



                

                except Exception as e:
                    print(f"❌ พลาดที่ดัชนี {index}: {e}")

            # --- จบรอบการวนดู Elements ---
            if not isRun: break

            # ระบบ Scroll อัจฉริยะ
            # if new_posts_found_this_scroll == 0:
            #     consecutive_no_new_posts += 1
            #     print(f"🔃 ไม่พบโพสต์ใหม่ (ครั้งที่ {consecutive_no_new_posts}/{max_no_new_posts_limit})")
                
            #     if consecutive_no_new_posts >= max_no_new_posts_limit:
            #         print("🛑 Safety Break: ไถจอนานเกินไปแล้วไม่พบข้อมูลใหม่ หยุดเพื่อป้องกันการโดนแบน")
            #         isRun = False
            #     else:
            #         # ไถจอแบบ Step Scroll ลึกหน่อยเพื่อกระตุ้นให้เว็บโหลดข้อมูลใหม่
            #         dist = random.randint(1500, 2500)
            #         steps = random.randint(3, 5)
            #         for _ in range(steps):
            #             driver.execute_script(f"window.scrollBy(0, {dist//steps})")
            #             time.sleep(random.uniform(0.3, 0.6))
            # else:
            #     consecutive_no_new_posts = 0 # รีเซ็ตตัวนับถ้าเจอของใหม่
            #     print(f"⬇️ เลื่อนจอปกติ (เจอใหม่ {new_posts_found_this_scroll})")
                
            #     # ✅ แก้ไขตรงนี้: เลื่อนปกติแต่ก็ต้องไถแบบ Step Scroll เหมือนมนุษย์
            #     dist = random.randint(1500, 2500)
            #     driver.execute_script(f"window.scrollBy(0, {dist})") # ไถครั้งเดียวเลยไม่ต้องแบ่ง step
            #     time.sleep(0.8) # ลดเวลารอ
            #     # steps = random.randint(2, 4)
            #     # for _ in range(steps):
            #     #     driver.execute_script(f"window.scrollBy(0, {dist//steps})")
            #     #     time.sleep(random.uniform(0.5, 1.2))
            
            # time.sleep(random.uniform(1.0, 2.0))
        if not found_new_in_round:
            consecutive_no_new_posts += 1
            print(f"🔃 ไม่พบโพสต์ใหม่เพิ่ม (ครั้งที่ {consecutive_no_new_posts}/{max_no_new_posts_limit})")
            
            if consecutive_no_new_posts >= max_no_new_posts_limit:
                print("🛑 Safety Break: ไถจอนานเกินไปแล้วหยุดเพื่อป้องกันการโดนแบน")
                isRun = False
            else:
                # ไถลึกหน่อยเพื่อกระตุ้นให้ Facebook โหลด Content ใหม่
                dist = random.randint(1800, 2800)
                steps = random.randint(3, 5)
                for _ in range(steps):
                    driver.execute_script(f"window.scrollBy(0, {dist//steps})")
                    time.sleep(random.uniform(0.4, 0.7))
        else:
            # ถ้ายังเจอของใหม่เรื่อยๆ (เพิ่งทำเสร็จไป 1 ตัวเมื่อกี้)
            consecutive_no_new_posts = 0 # รีเซ็ตตัวนับ
            # เลื่อนลงแค่นิดเดียวเพื่อให้โพสต์ถัดไปขยับขึ้นมา
            driver.execute_script(f"window.scrollBy(0, {random.randint(400, 700)})")
            time.sleep(1.0)

        time.sleep(random.uniform(1.0, 2.0))


        save_bulk_to_csharp(bot_id, "FACEBOOK", results)

        # 6. บันทึกผลลัพธ์ลง CSV
        folder_name = 'output_data'
        if not os.path.exists(folder_name):
            os.makedirs(folder_name)
        print(f"✅ สร้างโฟลเดอร์ {folder_name} เรียบร้อยแล้ว")
        df = pd.DataFrame(results)
        file_path = os.path.join(folder_name, f'facebook_bot_{bot_id}.csv')
        df.to_csv(file_path, index=False, encoding='utf-8-sig')
        print(f"💾 บันทึกข้อมูลลงใน {file_path}")

        requests.post(csharp_api_url, json={
            "botId": int(bot_id),
            "progress": "จบการทำงานของ Bot แล้ว",
            "isRunning": False,
            "isSuccess": True,
            "currentTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        },verify=False, timeout=10)


    except Exception as e:
        print(f"❌ เกิดข้อผิดพลาด: {str(e)}")
        driver.save_screenshot(f"error_bot_{bot_id}.png")
        requests.post(csharp_api_url, json={
            "botId": int(bot_id),
            "progress": f"Error: {str(e)}",
            "isRunning": False,
            "isSuccess": False
        }, verify=False, timeout=10)

    finally:
        driver.quit()


def send_progress_to_api(bot_id, progress_msg, api_url):
    """
    ส่งสถานะความคืบหน้าของบอทไปยัง API 
    :param bot_id: ID ของบอทที่กำลังทำงาน
    :param progress_msg: ข้อความแจ้งความคืบหน้า (เช่น "ดูดได้ 10 โพสต์แล้ว")
    :param api_url: URL ของ C# API
    """
    try:
        payload = {
            "botId": int(bot_id),
            "progress": progress_msg,
            "isRunning": True,
            "isSuccess": False,
            "currentTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        # ส่งข้อมูลแบบ POST (verify=False กรณีใช้ self-signed certificate ในเครื่อง)
        response = requests.post(api_url, json=payload, verify=False, timeout=10)
        
        if response.status_code == 200:
            print(f"📡 Progress Updated: {progress_msg}")
        else:
            print(f"⚠️ API Response Error ({response.status_code}): {response.text}")
            
    except requests.exceptions.RequestException as e:
        print(f"❌ ไม่สามารถติดต่อ API ได้: {e}")
    except Exception as e:
        print(f"❌ เกิดข้อผิดพลาดในฟังก์ชัน send_progress: {e}")


def get_total_comments_from_feed(article):
    try:
        # 1. ค้นหาข้อความที่มีคำว่า "ความคิดเห็น" หรือ "Comment"
        # XPATH นี้จะมองหา Span หรือ Div ที่บอกจำนวนคอมเมนต์
        comment_text_el = article.find_element(By.XPATH, ".//span[contains(text(), 'ความคิดเห็น') or contains(text(), 'Comment')]")
        comment_text = comment_text_el.text  # เช่น "15 ความคิดเห็น" หรือ "1.2K Comments"
        
        # 2. ใช้ Regex ดึงเฉพาะตัวเลขออกมา
        # กรณีเจอหน่วย K (หลักพัน)
        if 'K' in comment_text.upper():
            num = float(re.search(r'(\d+\.?\d*)', comment_text).group(1))
            return int(num * 1000)
        
        # กรณีตัวเลขปกติ
        match = re.search(r'(\d+)', comment_text.replace(',', ''))
        if match:
            return int(match.group(1))
            
        return 0
    except:
        # ถ้าหาไม่เจอเลย แปลว่าอาจจะยังไม่มีคนคอมเมนต์
        return 0


def extract_comments_simple(article, driver):
    wait = WebDriverWait(driver, 10)
    top_comments = []
    
    try:
        driver.execute_script("arguments[0].scrollIntoView({block: 'center', behavior: 'smooth'});", article)
        time.sleep(random.uniform(1, 1.5))
        
     
        comment_btn_selectors = [
            # แบบที่ 1: หาจาก aria-laebl (แบบมาตรฐานที่เจอในรูป 674545)
            ".//div[@aria-label='แสดงความคิดเห็น' or @aria-label='Comment']",
            
            # แบบที่ 2: หาจาก span ที่มีข้อความตรงเป๊ะ (แบบที่เจอในรูป 712ea5)
            ".//span[text()='แสดงความคิดเห็น']",
            
            # แบบที่ 3: หาจากบทบาทปุ่มที่มีข้อความข้างใน (กันพลาด)
            ".//div[@role='button' and contains(., 'แสดงความคิดเห็น')]",
            
            # แบบที่ 4: (ไม้ตาย) หาจุดไหนก็ได้ที่มีคำนี้ แล้วเลือกตัวแรก
            ".//*[contains(text(), 'แสดงความคิดเห็น')]"
        ]
        
        comment_btn = None
        for selector in comment_btn_selectors:
            try:
                # 1. ใช้ find_elements เพื่อไม่ให้พ่น Error เมื่อหาไม่เจอ
                elements = article.find_elements(By.XPATH, selector)
                
                for el in elements:
                    # 2. ตรวจสอบการมองเห็นและการใช้งาน
                    if el.is_displayed() and el.is_enabled():
                        comment_btn = el
                        break
                
                if comment_btn: break
            except: continue

        # --- แผนสำรองสุดท้าย (อยู่นอก Loop) ---
        if not comment_btn:
            try:
                comment_btn = article.find_element(By.XPATH, ".//span[text()='แสดงความคิดเห็น']")
            except:
                print("⚠️ หาปุ่มคอมเมนต์ไม่เจอ (ลองทุก Selector แล้ว)")
                return []

        # ✅ ย้ายมาตรงนี้: สั่งคลิก "เสมอ" ไม่ว่าจะหาเจอจากวิธีไหน
        try:
            driver.execute_script("arguments[0].scrollIntoView({block: 'center'});", comment_btn)
            time.sleep(0.5)
            driver.execute_script("arguments[0].click();", comment_btn)
            print("✅ คลิกเปิด Popup สำเร็จ")
        except Exception as e:
            print(f"❌ คลิกไม่ได้เนื่องจาก: {e}")
            return []
            # driver.execute_script("arguments[0].click();", comment_btn)
            # print("✅ คลิกเปิด Popup")

        try:
            wait.until(EC.presence_of_element_located((By.XPATH, "//div[@role='dialog']")))
            time.sleep(random.uniform(2.5, 3.5))

            # ดึงคอมเมนต์
            comment_blocks = driver.find_elements(By.XPATH, "//div[@role='dialog']//div[@role='article' and @aria-label]")
            
            # for el in comment_blocks:
            for idx, el in enumerate(comment_blocks, start=1):
                if len(top_comments) >= 3: break
                
                try:
                    aria_text = el.get_attribute("aria-label") or ""
                    author_name = "ไม่ระบุ"
                    c_time_str = "ไม่ระบุเวลา"

                    if "ความคิดเห็นจาก" in aria_text:
                        parts = aria_text.split("ความคิดเห็นจาก")[1].split("เมื่อ")
                        author_name = parts[0].strip()
                        if len(parts) > 1:
                            c_time_str = convert_fb_time_to_datetime(parts[1].strip())
                    elif "Comment by" in aria_text:
                        parts = aria_text.split("Comment by")[1].split(",")
                        author_name = parts[0].strip()
                        if len(parts) > 1:
                            c_time_str = convert_fb_time_to_datetime(parts[1].strip())

                    comment_content = ""

                    # --- 1. ดึงข้อความหลัก (Text + Text-based Emojis) ---
                    text_elements = el.find_elements(By.XPATH, ".//div[@dir='auto']")
                    if text_elements:
                        comment_content = text_elements[0].text.strip()

                    # --- 2. ดึงความหมายจาก Sticker/Image และรวมเข้ากับข้อความหลัก ---
                    img_elements = el.find_elements(By.XPATH, ".//img")
                    for img in img_elements:
                        src = img.get_attribute("src")
                        alt = img.get_attribute("alt") 
                        
                        if src and any(k in src for k in ["sticker", "emoji", "fbcdn"]):
                            sticker_meaning = alt if alt else ""
                            
                            # ถ้านำมาต่อท้าย ต้องแน่ใจว่าไม่ซ้ำกับที่มีอยู่แล้ว
                            if sticker_meaning and sticker_meaning not in comment_content: 
                                separator = " " if comment_content else ""
                                comment_content += f"{separator}{sticker_meaning}"

                    # --- 3. ประมวลผลและวิเคราะห์ (Sentiment Analysis Pipeline) ---
                    sentiment_label = "ทั่วไป"
                    sentiment_score = 0.5

                    if comment_content.strip():
                        try:
                            # A. เตรียมข้อความ (จัดการคำสแลงไทย เช่น 'ต๊าช' -> 'ยอดเยี่ยม')
                            cleaned_text = prepare_for_vader(comment_content) 
                            
                            # B. แปลง Emoji/Sticker เป็นภาษาอังกฤษ (เพื่อให้ VADER และ Translator เข้าใจ)
                            # ตัวอย่าง: "ดีจ้า ❤️" -> "ดีจ้า :red_heart:"
                            text_with_emoji_names = emoji.demojize(cleaned_text, language='en')
                            
                            # C. แปลไทย (รวมชื่อ Emoji) เป็นอังกฤษ 
                            # การแปลพร้อม Emoji ช่วยให้ Translator รักษาโทนของประโยคได้ดีขึ้น
                            analysis_input = text_with_emoji_names[:512]
                            translated_text = translator.translate(analysis_input)

                            # D. วิเคราะห์ด้วย VADER
                            vs = vader_analyzer.polarity_scores(translated_text)
                            compound_score = vs['compound'] 

                            # E. สรุปผล Label และ Score (0-1)
                            if compound_score >= 0.05:
                                sentiment_label = "เชิงบวก"
                            elif compound_score <= -0.05:
                                sentiment_label = "เชิงลบ"
                            else:
                                sentiment_label = "ทั่วไป"

                            sentiment_score = round((compound_score + 1) / 2, 4)
                            print(f"Sentiment: {sentiment_label} ({sentiment_score})")
                        except Exception as e:
                            print(f"Error analyzing sentiment for '{comment_content[:20]}...': {e}")

                    if author_name != "ไม่ระบุ":
                        top_comments.append({
                            "author": author_name,
                            "text": comment_content,
                            "time": c_time_str,
                            "sentiment": sentiment_label,
                            "sentiment_score": sentiment_score,
                            "isTopComment": idx
                            
                        })
                except Exception as e:
                    continue
        
        finally:
            # ปิด Popup
            time.sleep(1)
            try:
                close_btn = driver.find_element(By.XPATH, "//div[@role='dialog']//div[@aria-label='ปิด' or @aria-label='Close']")
                driver.execute_script("arguments[0].click();", close_btn)
            except:
                ActionChains(driver).send_keys(Keys.ESCAPE).perform()
            time.sleep(1.5)
        
        return top_comments

    except Exception as e:
        print(f"⚠️ ฟังก์ชันดึงคอมเมนต์ล้มเหลว: {e}")
        ActionChains(driver).send_keys(Keys.ESCAPE).perform()
        return []
    

