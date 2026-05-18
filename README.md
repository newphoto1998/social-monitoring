# 🤖 SocialBot - System Architecture & Workflows

ระบบวิเคราะห์ข้อมูลโซเชียล (SocialBot) ถูกออกแบบด้วยสถาปัตยกรรมแบบ Microservices-oriented แบ่งการทำงานออกเป็น 3 ส่วนหลัก ได้แก่ Frontend, Main API & Scheduler, และ Scraper Engine

## 🖥️ User Interface (UI) Overview
ระบบประกอบด้วยเมนูการทำงานหลัก 5 ส่วน ดังนี้:

### 1. Dashboard
หน้าแสดงภาพรวมข้อมูลสถิติของระบบ จำนวนบอทที่ทำงาน, โพสต์ที่เก็บมาได้ และกราฟสรุปผลข้อมูล
<img width="1256" height="636" alt="dashboard" src="https://github.com/user-attachments/assets/3a84b1dc-24ad-423e-a73a-03e308b6da91" />


### 2. Task Scheduler
หน้ารายการภารกิจ (Mission) ทั้งหมด พร้อมมุมมองแบบปฏิทินสำหรับการรันบอทตามรอบเวลา
<img width="1252" height="628" alt="task_scheduler" src="https://github.com/user-attachments/assets/28d8d5d7-75ce-4462-ae20-651b6e0c9afc" />


**2.1 สร้างตารางการทำงาน (Create Task):** ผู้ใช้สามารถกำหนดชื่อภารกิจ, วันเวลาที่เริ่มทำงาน และจัดลำดับขั้นตอน (Sequence) ของบอทที่ต้องการรันต่อเนื่องได้
<img width="1264" height="532" alt="create_task_scheduler" src="https://github.com/user-attachments/assets/00a8a0c6-82b1-40b4-94b2-f323f07b67b1" />


### 3. Bot Control
แบ่งออกเป็นการจัดการ 2 ระดับ พร้อมหน้าต่าง **Live Execution Stream** สำหรับดู Log การทำงานแบบเรียลไทม์

**3.1 Task Control (จัดการภารกิจ):** สั่งรันบอทที่ถูกจัดกลุ่มไว้เป็น Sequence
<img width="1258" height="626" alt="task_control" src="https://github.com/user-attachments/assets/eb84029a-34e0-42ab-ad65-8faf48690f74" />


**3.2 Bot Control (จัดการบอท):** สั่งรันและดูสถานะบอทรายตัว
<img width="1114" height="592" alt="botcontrol" src="https://github.com/user-attachments/assets/0b16d282-3a4b-43a3-ae6a-9bba368e5f25" />


### 4. Data Explorer (ระบบดูข้อมูล)
- **By URL:** แสดงข้อมูลเฉพาะจากการดึงด้วยเป้าหมาย URL
- **By Keyword:** แสดงข้อมูลเฉพาะจากการดึงด้วยคีย์เวิร์ด

<img width="1264" height="614" alt="dataexport_keyword_2" src="https://github.com/user-attachments/assets/8549036b-703d-4c79-a3e4-566038cbdda0" />
<img width="1268" height="340" alt="dataexport_keyword_1" src="https://github.com/user-attachments/assets/c12b2e87-8abd-4f3e-b18e-cfefc43a3712" />
<img width="1268" height="614" alt="dataexport_url" src="https://github.com/user-attachments/assets/eb3e6924-2438-4abd-9917-aa298bb09263" />


### 5. Config / Settings
สำหรับการสร้างและตั้งค่า Configuration ของบอทแต่ละตัว
<img width="1256" height="600" alt="bot_config" src="https://github.com/user-attachments/assets/171bcb7e-5e70-4b33-9d32-c926e7c2b42e" />


---

## 🛠️ Tech Stack
- **Frontend:** React, Redux, Axios, SignalR Client
- **Backend API & Scheduler:** .NET Core 8 API, C#, Entity Framework Core
- **Scraper Engine:** Python, FastAPI, Requests (พร้อมรองรับ Selenium)
- **Database:** Oracle Database
- **Real-time Communication:** SignalR

---

## 🔄 System Workflows

ระบบมีการทำงานหลักแบ่งออกเป็น 3 ส่วน ดังนี้:

### 1. Manual Bot Execution (การสั่งรันบอทรายตัว)
1. **[React]** ผู้ใช้กดปุ่มเริ่มบอทบน UI ➔ ส่ง HTTP POST Request ไปที่ C# API
2. **[C# API]** ทำการดึงข้อมูลการตั้งค่า (Config) ของบอทตัวนั้นออกมาจากระบบ ➔ `[Oracle Database]`
3. **[C# API]** Forward คำสั่งพร้อม Payload ไปที่ Scraper Engine ➔ `[Python FastAPI (Port 8000)]`
4. **[Python]** รับคำสั่งและเริ่มประมวลผล Web Scraping (Facebook / Pantip) ทันที

### 2. Scheduled Task Execution (การรันตามตารางเวลา)
1. **[C# Worker]** รัน Background Service ตรวจสอบรอบเวลาในระบบทุกๆ 1 นาที ➔ `[MySchedulerWorker]`
2. **[C# Worker]** ค้นหาคิวงานในฐานข้อมูลที่ตรงกับวันที่และเวลาปัจจุบัน (HH:mm) ➔ `[Oracle Database]`
3. **[C# Worker]** ดึงรายชื่อบอททั้งหมดที่ผูกอยู่ใน Sequence ของ Task นั้นๆ มาจัดลำดับคิว
4. **[C# Worker]** ทยอยส่ง HTTP POST ไปสั่งรันที่ Python FastAPI ทีละตัวตามลำดับ โดยจะรอจนกว่าตัวก่อนหน้าจะทำงานเสร็จสิ้นก่อนเริ่มตัวถัดไป

### 3. Real-time Progress Monitoring (ระบบติดตามสถานะเรียลไทม์)
1. **[Python]** ระหว่างที่ Scraper ทำงาน จะคอยส่งสถานะและ Log กลับมาเป็นระยะ (เช่น "ดูดได้ 10 โพสต์แล้ว")
2. **[Python]** ส่งสถานะผ่าน HTTP POST เข้ามาที่ Endpoint ของฝั่ง Backend ➔ `[/api/Bot/progress]`
3. **[C# API]** รับข้อความแล้วใช้ท่อสื่อสารยิง Broadcast แจ้งเตือนไปยังฝั่งหน้าเว็บทั้งหมด ➔ `[SignalR Hub (`/bothub`)]`
4. **[React]** รอฟัง Event ผ่าน Hook แล้วนำ Log มาเรนเดอร์อัปเดตบนหน้าต่าง Live Stream แบบเรียลไทม์ ➔ `[useSignalR]`



## 📊 System Architecture & Flowchart

```mermaid
sequenceDiagram
    autonumber
    participant UI as "React (Frontend)"
    participant API as "C# .NET API & SignalR"
    participant Worker as "C# BackgroundWorker"
    participant FastAPI as "Python FastAPI (Scraper)"

    Note over UI,FastAPI: 1. Manual Bot Execution
    UI->>API: HTTP POST (Start Bot)
    API->>FastAPI: HTTP POST /start-scraper (Payload)
    
    Note over API,FastAPI: 2. Scheduled Task Execution
    Worker->>API: Check & Fetch Queue (Every 1 Min)
    Worker->>FastAPI: HTTP POST /start-scraper (Run Sequentially)

    Note over UI,FastAPI: 3. Real-time Progress Monitoring
    loop During Scraping
        FastAPI->>API: HTTP POST /progress (Status Msg)
        API-->>UI: Broadcast via SignalR (ReceiveProgress)
    end


