import requests
import time
import os
from datetime import datetime
from bs4 import BeautifulSoup
import pandas as pd
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import urllib3
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# --- ฟังก์ชันแปลงวันที่เดิมของคุณ ---
def clean_thai_date(thai_date_str):
    thai_months = {
        "มกราคม": "01", "กุมภาพันธ์": "02", "มีนาคม": "03", "เมษายน": "04",
        "พฤษภาคม": "05", "มิถุนายน": "06", "กรกฎาคม": "07", "สิงหาคม": "08",
        "กันยายน": "09", "ตุลาคม": "10", "พฤศจิกายน": "11", "ธันวาคม": "12"
    }
    try:
        parts = thai_date_str.replace("เวลา", "").replace("น.", "").split()
        day = parts[0].zfill(2)
        month = thai_months[parts[1]]
        year = int(parts[2]) - 543
        time_str = parts[3] + ":00"
        return f"{year}-{month}-{day} {time_str}"
    except:
        return None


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
def run_pantip_crawler(bot_id, target_url,end_time,post_limit,csharp_api_url, stop_signals):

    send_progress_to_api(bot_id, "เริ่มทำงานของ Pantip Url Crawler", csharp_api_url)
 
    # 1) สร้าง WebDriver
    options = Options()
    # options.add_argument("--headless") # เปิดอันนี้ถ้าจะรันบน Server โดยไม่โชว์หน้าจอ browser
    options.add_experimental_option("detach", True)
    driver = webdriver.Chrome(options=options)
    
    try:
        # 2) เปิดหน้าเว็บ
        print(f"เปิด wevb")
        send_progress_to_api(bot_id, "กำลังเข้าเว็บ", csharp_api_url)
        print(f"กำลังเข้า wevb")
        driver.get(target_url)
        time.sleep(3)

        limit_date = datetime.strptime(end_time, "%Y-%m-%dT%H:%M:%S")
        print(f"Limit Date: {limit_date}")
        isRun = True
        dataObjCSV = []
        dataObjJSON = []
        count = 0

        while isRun:

            if stop_signals.get(bot_id) == True:
                print(f"🛑 Bot {bot_id}: สั่งหยุดทำงาน (While Loop)")
                isRun = False
                break

            soup = BeautifulSoup(driver.page_source, "html.parser")
            items = soup.select("ul.pt-list.pt-list-item__full-title.pt-list__type-a li.pt-list-item")
            
            for i in items:

                if stop_signals.get(bot_id) == True:
                    isRun = False
                    break

                try:
                    # 1. ดึงชื่อหัวข้อ
                    title_el = i.select_one("li.pt-list-item div.pt-list-item__title h2")
                    title = title_el.get_text(strip=True) if title_el else "ไม่มีชื่อหัวข้อ"

                    # 2. ดึงชื่อ Member (หา h5)
                    member_el = i.find("h5")
                    member = member_el.get_text(strip=True) if member_el else "ไม่ระบุชื่อ"

                    # 3. ดึงวันที่จาก Attribute 'title' ใน span
                    info_span = i.select_one(".pt-list-item__info span")
                    raw_date = info_span.get('title') if info_span else None
                    # นำไปเข้าฟังก์ชันแปลงเวลาที่คุณสร้างไว้
                    formatted_date = clean_thai_date(raw_date) if raw_date else "N/A"

                    # 4. ดึง Stats (Comment & Vote)
                    comment_el = i.select_one("li.pt-list-item div.pt-list-item__stats span.pt-li_stats-comment")
                    comment = comment_el.get_text(strip=True).replace('message', '').strip() if comment_el else "0"

                    # 5. ดึง vote
                    vote_el = i.select_one("li.pt-list-item div.pt-list-item__stats span.pt-li_stats-vote")
                    vote = vote_el.get_text(strip=True).replace('add_box', '').strip() if vote_el else "0"
                    
                    # 6. ดึง Link
                    link = el.get('href') if (el := i.select_one("li.pt-list-item a.gtm-latest-topic")) else "ไม่มี link"
                   

                    # 7. ดึง media fileรูป
                    post_media_list = []
                    media_el = i.select_one("div.pt-list-item__img")                    
                    media_result = media_el.get('data-bg') if media_el else "ไม่มีรูป"
               
                    print(f"{title} | {member} | {formatted_date} | {comment} | {vote} | {link} | {post_media_list}")
                  

                    # ตรวจสอบว่าโพสต์นี้มีอยู่ในระบบแล้วหรือไม่ (เช็คจาก C# API)
                    is_existing = False
                    try:
                        nurl = csharp_api_url.replace("/progress", "/check-url")
                        check_res = requests.get(f"{nurl}?url={link}", verify=False, timeout=5)
                        if check_res.status_code == 200:
                            is_existing = check_res.json().get('exists', False)
                            if not is_existing:
                                if media_result :
                                    post_media_list.append({
                                    "type": "IMAGE",
                                    "url": media_result
                                })
                    # แสดงผล
                    except:
                        is_existing = False # ถ้าเช็คไม่เจอ ให้ถือว่าเป็นโพสต์ใหม่ไปก่อน

                    # 8. เก็บข้อมูล
                    dataObjCSV.append({
                        'หัวข้อ': title,
                        'คนโพส': member,
                        'วันที่โพส': formatted_date,
                        'จำนวนความคิดเห็น': comment,
                        'จำนวนโหวต': vote
                    })

                    dataObjJSON.append({
                        'TopicName': title,
                        'ContentText': title,
                        'AuthorName': member,
                        'PostUrl': link,
                        'LikeCount': 0,
                        'CommentCount': comment,
                        'ShareCount': vote,
                        'SaveCount': 0,
                        'ViewCount': 0,
                        'PostDate': datetime.strptime(formatted_date, "%Y-%m-%d %H:%M:%S").isoformat() if formatted_date else None,
                        'MediaItems': post_media_list



                    })

                    if not is_existing:
                        count += 1
                        print(f"✨ โพสต์ใหม่ ({count}/{post_limit}): {title}")
                        # --- ส่ง Progress ไปที่ C# API ทุกๆ 5 โพสต์ ---
                        if count % 5 == 0:
                            send_progress_to_api(bot_id, f"ดูดได้ {count} โพสต์แล้ว", csharp_api_url)
                    else:
                        print(f"🔄 โพสต์เดิม (อัปเดตยอด): {title}")
                        send_progress_to_api(bot_id, f"🔄 โพสต์เดิม (อัปเดตยอด): {title}", csharp_api_url)
                        


                    #A หยุดเมื่อเก็บ "โพสต์ใหม่" ครบตามลิมิต
                    if count >= post_limit:
                        print(f"🛑 หยุดทำงาน: เก็บครบจำนวน {post_limit} โพสต์แล้ว")
                        send_progress_to_api(bot_id, f"หยุดทำงาน: เก็บครบจำนวน {post_limit} โพสต์แล้ว", csharp_api_url)   
                        isRun = False
                        break

                    # B หยุดเมื่อวันที่โพสต์เก่ากว่า limit_date
                    current_post_date = datetime.strptime(formatted_date, "%Y-%m-%d %H:%M:%S")
                    if limit_date > current_post_date:
                        print(f"🛑 หยุดทำงาน: เจอโพสต์เก่ากว่า {end_time} แล้ว")
                        send_progress_to_api(bot_id, f"หยุดทำงาน: เจอโพสต์เก่ากว่า {end_time} แล้ว", csharp_api_url)  
                        isRun = False
                        break

               
    
                    # count += 1
                            
                except Exception as e:
                    continue
            
            if not isRun: break
            
            # เลื่อนจอเพื่อโหลดข้อมูลเพิ่ม
            driver.execute_script("window.scrollBy(0, 2000)")
            time.sleep(2)

        # 5. บันทึกลง database
        save_bulk_to_csharp(bot_id, "PANTIP", dataObjJSON)
    

        # 6. บันทึกผลลัพธ์ลง CSV
        folder_name = 'output_data'
        if not os.path.exists(folder_name):
            os.makedirs(folder_name)
        print(f"✅ สร้างโฟลเดอร์ {folder_name} เรียบร้อยแล้ว")
        df = pd.DataFrame(dataObjCSV)
        file_path = os.path.join(folder_name, f'pantip_bot_{bot_id}.csv')
        df.to_csv(file_path, index=False, encoding='utf-8-sig')
        print(f"💾 บันทึกข้อมูลลงใน {file_path}")

       # 7. แจ้ง C# API ว่าทำงานเสร็จแล้ว
        requests.post(csharp_api_url, json={
            "botId": int(bot_id),
            "progress": "จบการทำงานของ Bot แล้ว",
            "isRunning": False,
            "isSuccess": True,
            "currentTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        },verify=False, timeout=10)

    except Exception as e:
        # รายงาน Error ไปที่ C#
        requests.post(csharp_api_url, json={
            "botId": int(bot_id),
            "progress": f"เกิดข้อผิดพลาด: {str(e)}",
            "isRunning": False,
            "isSuccess": False,
            "currentTime": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        },verify=False, timeout=10)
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