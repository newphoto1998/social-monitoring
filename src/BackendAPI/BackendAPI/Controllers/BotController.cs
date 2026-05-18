using BackendAPI.DBModels;
using BackendAPI.Hubs;
using BackendAPI.ViewModels;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.Hosting;
using System.Globalization;
using System.Linq;
using System.Reflection;
using System.Text.RegularExpressions;
using static BackendAPI.ViewModels.Dashboard;

namespace BackendAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BotController : ControllerBase
    {
        private readonly ApplicationContext _context;
        private readonly IHubContext<BotHub> _hubContext;

        public BotController(ApplicationContext context, IHubContext<BotHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        [HttpPost("start/{id}")]
        public async Task<IActionResult> StartBot(int id)
        {
            // 1. ดึงข้อมูลบอทจาก Oracle (ที่ Scaffold มา)
            var botConfig = await _context.BotSettings.Where(x => x.BotId.ToString() == id.ToString()).FirstOrDefaultAsync();
            if (botConfig == null) return NotFound("ไม่พบข้อมูลบอท");

            // 2. เตรียมข้อมูลส่งให้ FastAPI (Python)
            var payload = new
            {
                bot_id = botConfig.BotId,
                platform = botConfig.Platform ?? "",
                end_time = botConfig.ExpiryDate,
                post_limit = botConfig.PostsLimits,
                mode = botConfig.SearchMode ?? "",
                url = botConfig.TargetUrl ?? "",
                word = botConfig.SearchKeyword ?? ""

            };

            // 3. ยิง HTTP POST ไปหา FastAPI (พอร์ต 8000)
            using var client = new HttpClient();
            try
            {
                // ยิงไปที่ Endpoint ของ FastAPI ที่เราสร้างไว้
                var response = await client.PostAsJsonAsync("http://localhost:8000/start-scraper", payload);

                if (response.IsSuccessStatusCode)
                {
                    return Ok(new { message = "ส่งคำสั่งเริ่มบอทสำเร็จ!" });
                }
                return BadRequest("FastAPI ตอบกลับด้วย Error");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"ติดต่อ FastAPI ไม่ได้: {ex.Message}");
            }
        }

        [HttpPost("stop/{botId}")]
        public async Task<IActionResult> StopBot(int botId)
        {
            try
            {
                using (var client = new HttpClient())
                {
                    string pythonApiUrl = $"http://localhost:8000/stop_bot/{botId}";

                    // ยิงคำสั่งไปหา Python
                    var response = await client.PostAsync(pythonApiUrl, null);

                    if (!response.IsSuccessStatusCode)
                    {
                        Console.WriteLine($"Failed to notify Python for Bot {botId}");
                    }
                }

                await _hubContext.Clients.All.SendAsync("ReceiveProgress",
                    botId,
                    "🛑 กำลังหยุดการทำงาน...",
                    false, // isRunning = false เพื่อปลดล็อกปุ่ม
                    false, // isSuccess = false เพราะเป็นการหยุดกลางคัน
                    DateTime.Now.ToString("HH:mm:ss") // ส่งเวลาปัจจุบันไปด้วย
                );

                return Ok(new { message = "Stop command sent to Python engine" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }

        [HttpPost("run-scheduler-sequence/{schedulerId}")]
        public async Task<IActionResult> RunSchedulerSequence(int schedulerId)
        {
            // 1. ดึงรายการบอททั้งหมดที่อยู่ใน Scheduler นี้ (เรียงตามลำดับ)
            var botsInSequence = await (from m in _context.BotSchedulerMappings
                                        join b in _context.BotSettings on m.BotId equals b.BotId
                                        where m.SchedulerId == schedulerId
                                        orderby m.MappingId // หรือฟิลด์ที่ใช้เรียงลำดับ
                                        select b).ToListAsync();

            if (botsInSequence == null || !botsInSequence.Any())
                return NotFound("ไม่พบรายการบอทใน Scheduler นี้");

            using var client = new HttpClient();
            client.Timeout = TimeSpan.FromMinutes(30);

            var results = new List<object>();

            // 2. วนลูปส่งคำสั่งรันทีละตัว
            foreach (var bot in botsInSequence)
            {
                var payload = new
                {
                    bot_id = bot.BotId,
                    platform = bot.Platform ?? "",
                    end_time = bot.ExpiryDate,
                    post_limit = bot.PostsLimits,
                    mode = bot.SearchMode ?? "",
                    url = bot.TargetUrl ?? "",
                    word = bot.SearchKeyword ?? ""
                };

                try
                {
                    // ยิงหา FastAPI และ "รอ" (await) จนกว่า Python จะ return message กลับมา
                    var response = await client.PostAsJsonAsync("http://localhost:8000/start-scraper", payload);

                    if (response.IsSuccessStatusCode)
                    {
                        results.Add(new { bot_id = bot.BotId, status = "Success" });
                    }
                    else
                    {
                        results.Add(new { bot_id = bot.BotId, status = "Failed", error = "FastAPI Error" });
                        // เลือกได้ว่าจะหยุด Loop ทันที (break) หรือจะรันตัวถัดไปต่อ
                        // break; 
                    }
                }
                catch (Exception ex)
                {
                    results.Add(new { bot_id = bot.BotId, status = "Error", message = ex.Message });
                    break; // ถ้าติดต่อ Python ไม่ได้เลย ควรหยุด Pipeline
                }
            }

            return Ok(new { message = "Sequence execution finished", details = results });
        }

        [HttpPost("progress")]
        public async Task<IActionResult> UpdateProgress([FromBody] BotProgressDto req)
        {
            // 1. ตรวจสอบข้อมูล
            if (req == null) return BadRequest();

            // 2. ยิงข้อมูลผ่าน SignalR ไปยัง Client ทุกคนที่เชื่อมต่ออยู่
            // "ReceiveProgress" คือชื่อ Event ที่ฝั่ง React ต้องรอฟัง
            await _hubContext.Clients.All.SendAsync("ReceiveProgress", req.BotId, req.Progress, req.IsRunning, req.IsSuccess, req.currentTime);
            //await _hubContext.Clients.All.SendAsync("ReceiveProgress", 999, "Test Message");

            Console.WriteLine($"Bot {req.BotId} reported: {req.Progress} currentTime:{req.currentTime}");

            return Ok(new { message = "Progress received and broadcasted" });
        }
        [HttpPost("save-bulk")]
        public async Task<IActionResult> SaveBulk([FromBody] BulkPostRequest req)
        {
            var startTime = DateTime.Now;
            var now = DateTime.Now;
            int savedCount = 0;
            int updatedCount = 0;

            // 1. เตรียม List สำหรับเก็บข้อมูลที่จะ Insert เป็นชุด (Batch)
            var postsToInsert = new List<SocialPost>();
            var historiesToInsert = new List<SocialPostHistory>();
            var mediaToInsert = new List<PostMedium>();
            var commentsToInsert = new List<PostComment>();

            try
            {
                if (req.Posts == null || !req.Posts.Any()) return BadRequest("No data provided");

                // 2. ดึง URL ทั้งหมดมาเช็คซ้ำ (แก้ปัญหา ORA-00932 ด้วยการดึงมาพักใน Memory)
                var incomingUrls = req.Posts.Select(p => p.PostUrl).Distinct().ToList();
                var existingPosts = await _context.SocialPosts
                    .Where(p => incomingUrls.Contains(p.PostUrl))
                    .ToListAsync();

                // 3. วนลูปจัดการข้อมูล
                foreach (var p in req.Posts.GroupBy(p => p.PostUrl).Select(g => g.First()))
                {
                    var existing = existingPosts.FirstOrDefault(ep => ep.PostUrl == p.PostUrl);

                    if (existing != null)
                    {
                        // --- [CASE: UPDATE] ---
                        if ((now - existing.PostDate).Value.TotalDays <= 3)
                        {
                            existing.PerEngLike = p.LikeCount - existing.EngLike;
                            existing.PerEngComment = p.CommentCount - existing.EngComment;
                            existing.PerEngShare = p.ShareCount - existing.EngShare;
                            existing.PerEngView = p.ViewCount - existing.ViewCount;

                            existing.EngLike = p.LikeCount;
                            existing.EngComment = p.CommentCount;
                            existing.EngShare = p.ShareCount;
                            existing.EngSave = p.SaveCount;
                            existing.ViewCount = p.ViewCount;
                            existing.ImpDate = now;
                            updatedCount++;
                        }
                    }
                    else
                    {
                        // --- [CASE: INSERT] ---
                        var newPost = new SocialPost
                        {
                            PostKey = Guid.NewGuid().ToString("N").ToUpper(),
                            BotId = req.BotId,
                            Platform = req.Platform.ToUpper(),
                            TopicName = CleanData(p.TopicName),
                            ContentText = CleanData(p.ContentText),
                            AuthorName = CleanData(p.AuthorName),
                            PostUrl = p.PostUrl,
                            EngLike = p.LikeCount,
                            EngComment = p.CommentCount,
                            EngShare = p.ShareCount,
                            EngSave = p.SaveCount,
                            ViewCount = p.ViewCount,
                            PostDate = p.PostDate ?? now,
                            ImpDate = now,
                            PerEngLike = 0,
                            PerEngComment = 0,
                            PerEngShare = 0,
                            PerEngView = 0
                        };
                        postsToInsert.Add(newPost);

                        // เก็บ History ลง List รอ Insert
                        historiesToInsert.Add(new SocialPostHistory
                        {
                            PostKey = newPost.PostKey,
                            LikeCount = p.LikeCount,
                            CommentCount = p.CommentCount,
                            ShareCount = p.ShareCount,
                            ViewCount = p.ViewCount,
                            RecordDate = now
                        });

                        // เก็บ Media ลง List รอ Insert
                        if (p.MediaItems != null && p.MediaItems.Any())
                        {
                            foreach (var m in p.MediaItems)
                            {
                                mediaToInsert.Add(new PostMedium
                                {
                                    PostKey = newPost.PostKey,
                                    MediaType = m.Type,
                                    MediaUrl = m.Url
                                });
                            }
                        }

                        // เก็บ Comments ลง List รอ Insert
                        if (p.Comments != null && p.Comments.Any())
                        {
                            foreach (var c in p.Comments)
                            {
                                commentsToInsert.Add(new PostComment
                                {
                                    PostKey = newPost.PostKey,
                                    AuthorName = CleanData(c.Author),
                                    CommentText = CleanData(c.Text),
                                    CommentDate = DateTime.TryParse(c.Time, out var cDate) ? cDate : now,
                                    Sentiment = c.Sentiment,
                                    SentimentScore = c.Sentiment_score,
                                    IsTopComment = c.IsTopComment.ToString()
                                });
                            }
                        }
                    }
                }

                // 4. บันทึกข้อมูลทั้งหมด (Transactional)
                using (var transaction = await _context.Database.BeginTransactionAsync())
                {
                    try
                    {
                        if (postsToInsert.Any()) await _context.SocialPosts.AddRangeAsync(postsToInsert);
                        if (historiesToInsert.Any()) await _context.SocialPostHistories.AddRangeAsync(historiesToInsert);
                        if (mediaToInsert.Any()) await _context.PostMedia.AddRangeAsync(mediaToInsert);
                        if (commentsToInsert.Any()) await _context.PostComments.AddRangeAsync(commentsToInsert);

                        await _context.SaveChangesAsync(); // บันทึกทั้ง Update และ Insert
                        await transaction.CommitAsync();
                        savedCount = postsToInsert.Count;
                    }
                    catch (Exception)
                    {
                        await transaction.RollbackAsync();
                        throw;
                    }
                }

                // 5. บันทึก LOG ความสำเร็จ
                var runTimeSec = (DateTime.Now - startTime).TotalSeconds;
                _context.BotLogs.Add(new BotLog
                {
                    BotId = req.BotId,
                    LogLevel = "SUCCESS",
                    Message = $"Inserted: {savedCount}, Updated: {updatedCount}, Total: {req.Posts.Count}",
                    LogDate = DateTime.Now
                });
                await _context.SaveChangesAsync();

                // 6. SignalR Notification
                await _hubContext.Clients.All.SendAsync("ReceiveProgress",
                    req.BotId,
                    $"✅ Sync Complete: {savedCount} new, {updatedCount} updated | {runTimeSec:F2}s",
                    false);

                return Ok(new { saved = savedCount, updated = updatedCount });
            }
            catch (Exception ex)
            {
                // บันทึก ERROR LOG
                _context.BotLogs.Add(new BotLog
                {
                    BotId = req.BotId,
                    LogLevel = "ERROR",
                    Message = ex.Message.Length > 500 ? ex.Message.Substring(0, 500) : ex.Message,
                    LogDate = DateTime.Now
                });
                await _context.SaveChangesAsync();
                return BadRequest(new { error = ex.Message });
            }
        }
        [HttpGet("get-all-bot")]
        public async Task<ActionResult<IEnumerable<object>>> GetAllBots()
        {
            var query = await (from b in _context.BotSettings
                               select new
                               {
                                   bot_id = b.BotId,
                                   bot_name = b.BotName,
                                   platform = b.Platform,
                                   target_url = b.TargetUrl,
                                   search_mode = b.SearchMode,
                                   search_keyword = b.SearchKeyword,
                                   current_status = b.CurrentStatus,
                                   expiry_date = b.ExpiryDate,
                                   postsLimits = b.PostsLimits,
                                   // เลือกรายการล่าสุดจากกลุ่ม Logs
                                   last_sync = DateTime.Now.ToString("dd/MM/yyyy")
                               }).OrderBy(x => x.bot_id).ToListAsync();



            return Ok(query);
        }

        [HttpGet("get-bot-for-setting")]
        public async Task<ActionResult<IEnumerable<BotSettings.BotConfigResponse>>> GetBotsConfig()
        {

            var rawData = await _context.BotSettings.ToListAsync();
            var bots = rawData.Select(b => new BotSettings.BotConfigResponse
            {
                Id = b.BotId.ToString(),
                Name = b.BotName,
                Status = b.IsActive == "1" ? "Active" : "Inactive",

                StopBeforeDate = b.ExpiryDate.Value.ToString("yyyy-MM-ddTHH:mm", System.Globalization.CultureInfo.InvariantCulture),
                PostsLimits = b.PostsLimits,
                Platform = b.Platform,
                TargetUrl = b.TargetUrl,
                SearchKeyword = b.SearchKeyword,
                SearchMode = b.SearchMode == "TARGET" ? "Target" : "Keyword"
            }).ToList();

            return Ok(bots);

        }

        [HttpPost("save-bot")]
        public async Task<IActionResult> SaveBot([FromBody] BotSettings.BotSettingRequest request)
        {
            try
            {
                // 1. ตรวจสอบโหมด (SearchMode) ให้ตรงกับ Constraint ใน Oracle (ต้องเป็นพิมพ์ใหญ่)
                string mode = request.SearchMode.ToUpper();
                if (mode != "TARGET" && mode != "KEYWORD")
                {
                    return BadRequest("Invalid Search Mode. Use 'Target' or 'Keyword'.");
                }

                var edit = _context.BotSettings.Where(x => x.BotId.ToString() == request.Id).Count() > 0;

                if (edit)
                {
                    var existingBot = await _context.BotSettings
                                    .FirstOrDefaultAsync(b => b.BotId.ToString() == request.Id);

                    if (existingBot != null)
                    {
                        // 2. อัปเดตค่าต่างๆ ลงใน Object เดิมที่ดึงมา
                        existingBot.BotName = request.Name;
                        existingBot.Platform = request.Platform;
                        existingBot.SearchMode = mode;
                        existingBot.TargetUrl = request.TargetUrl;
                        existingBot.SearchKeyword = request.SearchKeyword;
                        existingBot.IsActive = request.Status == "Active" ? "1" : "0";

                        existingBot.ExpiryDate = Convert.ToDateTime(request.StopBeforeDate);
                        existingBot.PostsLimits = request.PostsLimits;
                        existingBot.UpdatedAt = DateTime.Now;

                        await _context.SaveChangesAsync();
                        return Ok(new { message = "แก้ไขบอทสำเร็จ", botId = existingBot.BotId });
                    }

                }

                var newBot = new BotSetting
                {
                    BotName = request.Name,
                    Platform = request.Platform,
                    SearchMode = mode,
                    TargetUrl = request.TargetUrl,
                    SearchKeyword = request.SearchKeyword,
                    PostsLimits = request.PostsLimits,
                    IsActive = request.Status == "Active" ? "1" : "0",
                    ExpiryDate = Convert.ToDateTime(request.StopBeforeDate),
                    CurrentStatus = "IDLE"
                };

                _context.BotSettings.Add(newBot);
                await _context.SaveChangesAsync();

                return Ok(new { message = "บันทึกบอทสำเร็จ", botId = newBot.BotId });
            }
            catch (Exception ex)
            {
                // หากเกิด ORA-XXXX จะติดที่ตรงนี้
                return StatusCode(500, $"Database Error: {ex.Message}");
            }
        }

        [HttpGet("get-social-post")]
        public async Task<ActionResult<IEnumerable<SocialPostDto>>> GetPosts()
        {
            try
            {
                // 1. ดึง BotId ที่ต้องการ
                var targetBotIds = await _context.BotSettings
                    .Where(x => x.SearchMode == "TARGET")
                    .Select(x => (decimal?)x.BotId)
                    .ToListAsync();

                // 2. Query ข้อมูลแบบ Left Join
                var query = from post in _context.SocialPosts
                            where targetBotIds.Contains(post.BotId)

                            // Left Join post_media
                            join media in _context.PostMedia on post.PostKey equals media.PostKey into mediaGroup
                            from m in mediaGroup.DefaultIfEmpty()

                                // Left Join post_comment
                            join comment in _context.PostComments on post.PostKey equals comment.PostKey into commentGroup
                            from c in commentGroup.DefaultIfEmpty()

                            select new { post, m, c };

                var rawData = await query.AsNoTracking().ToListAsync();

                // 3. จัดกลุ่มด้วย PostKey เพื่อป้องกันข้อมูลซ้ำจากการ Join
                var posts = rawData.GroupBy(x => x.post.PostKey).Select(g =>
                {
                    // ดึงข้อมูลหลักของ Post (ตัวแรกในกลุ่ม)
                    var p = g.First().post;

                    // ตรวจสอบ Media: ต้องเช็ค g.First().m ไม่เป็น null ก่อนเข้าถึง Property

                    var firstMedia = g.FirstOrDefault(x => x.m != null)?.m;
                    // 1. รวบรวม URL ทั้งหมด (กรองตัวที่ว่างออก)
                    var allUrls = g.Where(x => x.m != null && !string.IsNullOrEmpty(x.m.MediaUrl))
                   .Select(x => x.m.MediaUrl)
                   .Distinct()
                   .ToList();

                    return new SocialPostDto
                    {
                        postKey = p.PostKey,
                        Source = p.Platform?.ToUpper() ?? "UNKNOWN",
                        Author = p.AuthorName ?? "Anonymous",
                        Content = p.ContentText ?? "",
                        Url = p.PostUrl ?? "",
                        Date = p.PostDate?.ToString("yyyy-MM-dd HH:mm") ?? "-",
                        FetchedDate = p.ImpDate?.ToString("yyyy-MM-dd") ?? "-",

                        Likes = Convert.ToInt32(p.EngLike ?? 0),
                        Shares = Convert.ToInt32(p.EngShare ?? 0),
                        CommentsCount = Convert.ToInt32(p.EngComment ?? 0),
                        Views = Convert.ToInt32(p.ViewCount ?? 0),
                        PerLike = Convert.ToInt32(p.PerEngLike ?? 0),
                        PerComment = Convert.ToInt32(p.PerEngComment ?? 0),
                        PerShared = Convert.ToInt32(p.PerEngShare ?? 0),
                        PerView = Convert.ToInt32(p.PerEngView ?? 0),
                        Sentiment = "Neutral",

                        //Media = firstMedia != null ? new MediaDto
                        //{
                        //    Type = firstMedia.MediaType?.ToLower() ?? "image",
                        //    Url = firstMedia.MediaUrl ?? "",
                        //    Thumbnail = firstMedia.MediaUrl ?? "" // ใช้ MediaUrl เป็น Thumbnail ถ้าไม่มี field แยก
                        //} : null,
                        MediaType = g.FirstOrDefault(x => x.m != null)?.m.MediaType?.ToLower() ?? "image",
                        MediaUrls = allUrls,

                        // Mapping Comments โดยกรองเฉพาะตัวที่ไม่เป็น Null
                        TopComments = g.Where(x => x.c != null)
                                       // 1. Group ด้วยคอมเมนต์เองก่อน เพื่อกำจัดแถวซ้ำที่เกิดจากการ Join กับ Media
                                       .GroupBy(x => x.c.CommentText)
                                       .Select(group => group.First().c)

                                       // 2. เรียงตามลำดับที่บันทึกไว้ใน DB (1, 2, 3)
                                       .OrderBy(c => Convert.ToInt16(c.IsTopComment))

                                       // 3. ดึงมา 3 อันดับแรก
                                       .Take(3)
                                       .Select(c => new TopCommentDto
                                       {
                                           // ดึงค่า 1, 2, 3 จากคอลัมน์ IS_TOP_COMMENT มาใส่ใน Seq
                                           Seq = Convert.ToInt16(c.IsTopComment),
                                           User = c.AuthorName ?? "Unknown",
                                           Text = c.CommentText ?? "",
                                           Sentiment = c.Sentiment ?? "NEUTRAL",
                                           Time = c.CommentDate?.ToString("dd/MM/yyyy HH:mm") ?? ""
                                        }).ToList()
                    };
                }).ToList();

                return Ok(posts);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal error: {ex.Message}");
            }
        }


        [HttpGet("get-social-post-word")]
        public async Task<ActionResult<IEnumerable<SocialPostWordDto>>> GetPostsWord()
        {
            try
            {


                string[] tailwindColors = {
                    "blue", "indigo", "emerald",
                    "amber", "rose", "violet",
                    "cyan", "fuchsia"
                };
                Random rnd = new Random();

                var rawData = await (
                                    from post in _context.SocialPosts
                                    join config in _context.BotSettings
                                        on post.BotId equals config.BotId
                                    where post.TopicName != null
                                          && config.SearchMode == "KEYWORD"
                                    group post by post.TopicName into g
                                    select new
                                    {
                                        TopicName = g.Key,
                                        Count = g.Count(),
                                        LastDate = g.Max(x => x.ImpDate)
                                    }
                                )
                                .AsNoTracking()
                                .ToListAsync();

                var result = rawData.Select(topic => new SocialPostWordDto
                {
                    id = Guid.NewGuid().ToString("N"),
                    name = topic.TopicName,
                    count = topic.Count,
                    lastUpdate = GetTimeAgo(Convert.ToDateTime(topic.LastDate)),
                    UpdateDate = Convert.ToDateTime(topic.LastDate).AddYears(-543).ToString("yyyy-MM-dd"),

                    // ✔ ทำใน memory
                    color = tailwindColors[rnd.Next(tailwindColors.Length)]
                }).ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }


        [HttpGet("get-social-post-word/{safeKeyword?}")]
        public async Task<ActionResult<IEnumerable<SocialPostWordDto>>> GetPostsWord(string? safeKeyword = null)
        {
            try
            {
                // 1. ดึง BotId ที่ต้องการ
                var targetBotIds = await _context.BotSettings
                    .Where(x => x.SearchMode == "KEYWORD")
                    .Select(x => (decimal?)x.BotId)
                    .ToListAsync();

                // 2. Query ข้อมูลแบบ Left Join
                var query = from post in _context.SocialPosts
                            where targetBotIds.Contains(post.BotId) && post.TopicName == safeKeyword

                            // Left Join post_media
                            join media in _context.PostMedia on post.PostKey equals media.PostKey into mediaGroup
                            from m in mediaGroup.DefaultIfEmpty()

                                // Left Join post_comment
                            join comment in _context.PostComments on post.PostKey equals comment.PostKey into commentGroup
                            from c in commentGroup.DefaultIfEmpty()

                            select new { post, m, c };

                var rawData = await query.AsNoTracking().ToListAsync();

                // 3. จัดกลุ่มด้วย PostKey เพื่อป้องกันข้อมูลซ้ำจากการ Join
                var posts = rawData.GroupBy(x => x.post.PostKey).Select(g =>
                {
                    // ดึงข้อมูลหลักของ Post (ตัวแรกในกลุ่ม)
                    var p = g.First().post;

                    // ตรวจสอบ Media: ต้องเช็ค g.First().m ไม่เป็น null ก่อนเข้าถึง Property

                    var firstMedia = g.FirstOrDefault(x => x.m != null)?.m;
                    // 1. รวบรวม URL ทั้งหมด (กรองตัวที่ว่างออก)
                    var allUrls = g.Where(x => x.m != null && !string.IsNullOrEmpty(x.m.MediaUrl))
                   .Select(x => x.m.MediaUrl)
                   .Distinct()
                   .ToList();

                    return new SocialPostDto
                    {
                        postKey = p.PostKey,
                        Source = p.Platform?.ToUpper() ?? "UNKNOWN",
                        Author = p.AuthorName ?? "Anonymous",
                        Content = p.ContentText ?? "",
                        Url = p.PostUrl ?? "",
                        Date = p.PostDate?.ToString("yyyy-MM-dd HH:mm") ?? "-",
                        FetchedDate = p.ImpDate?.ToString("yyyy-MM-dd") ?? "-",

                        Likes = Convert.ToInt32(p.EngLike ?? 0),
                        Shares = Convert.ToInt32(p.EngShare ?? 0),
                        CommentsCount = Convert.ToInt32(p.EngComment ?? 0),
                        Views = Convert.ToInt32(p.ViewCount ?? 0),
                        PerLike = Convert.ToInt32(p.PerEngLike ?? 0),
                        PerComment = Convert.ToInt32(p.PerEngComment ?? 0),
                        PerShared = Convert.ToInt32(p.PerEngShare ?? 0),
                        PerView = Convert.ToInt32(p.PerEngView ?? 0),
                        Sentiment = "Neutral",

                        //Media = firstMedia != null ? new MediaDto
                        //{
                        //    Type = firstMedia.MediaType?.ToLower() ?? "image",
                        //    Url = firstMedia.MediaUrl ?? "",
                        //    Thumbnail = firstMedia.MediaUrl ?? "" // ใช้ MediaUrl เป็น Thumbnail ถ้าไม่มี field แยก
                        //} : null,
                        MediaType = g.FirstOrDefault(x => x.m != null)?.m.MediaType?.ToLower() ?? "image",
                        MediaUrls = allUrls,

                        // Mapping Comments โดยกรองเฉพาะตัวที่ไม่เป็น Null
                        TopComments = g.Where(x => x.c != null)
                                       // 1. Group ด้วยคอมเมนต์เองก่อน เพื่อกำจัดแถวซ้ำที่เกิดจากการ Join กับ Media
                                       .GroupBy(x => x.c.CommentText)
                                       .Select(group => group.First().c)

                                       // 2. เรียงตามลำดับที่บันทึกไว้ใน DB (1, 2, 3)
                                       .OrderBy(c => Convert.ToInt16(c.IsTopComment))

                                       // 3. ดึงมา 3 อันดับแรก
                                       .Take(3)
                                       .Select(c => new TopCommentDto
                                       {
                                           // ดึงค่า 1, 2, 3 จากคอลัมน์ IS_TOP_COMMENT มาใส่ใน Seq
                                           Seq = Convert.ToInt16(c.IsTopComment),
                                           User = c.AuthorName ?? "Unknown",
                                           Text = c.CommentText ?? "",
                                           Sentiment = c.Sentiment ?? "NEUTRAL",
                                           Time = c.CommentDate?.ToString("dd/MM/yyyy HH:mm") ?? ""
                                       }).ToList()
                    };
                }).ToList();

                return Ok(posts);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal error: {ex.Message}");
            }
        }


        [HttpGet("dashboard")]
        public IActionResult GetBotsWithPostCount()
        {
            // 1. เตรียมข้อมูล Bot Settings
            //    var botSettings = new List<Dashboard.BotSettingDTO>
            //{
            //    new Dashboard.BotSettingDTO { BOT_ID = 1, BOT_NAME = "BOT_PANTIP", PLATFORM = "PANTIP", SEARCH_MODE = "URL", POSTS_LIMITS = 1000 },
            //    new Dashboard.BotSettingDTO { BOT_ID = 2, BOT_NAME = "BOT_FACEBOOK_WORD", PLATFORM = "FACEBOOK", SEARCH_MODE = "KEYWORD", POSTS_LIMITS = 500 },
            //    new Dashboard.BotSettingDTO { BOT_ID = 3, BOT_NAME = "BOT_FACEBOOK_URL", PLATFORM = "FACEBOOK", SEARCH_MODE = "URL", POSTS_LIMITS = 500 }
            //};

            // 2. เตรียมข้อมูล Social Posts (มี BOT_ID เพื่อใช้อ้างอิง)
            //    var socialPosts = new List<Dashboard.SocialPostDTO>
            //{
            //    new Dashboard.SocialPostDTO { KEY = "18", BOT_ID = 1, PLATFORM = "PANTIP", TOPIC = "กลุ่ม ครอบครัวชิวาวา ชลบุรี", LIKES = 45 },
            //    new Dashboard.SocialPostDTO { KEY = "19", BOT_ID = 3, PLATFORM = "FACEBOOK", TOPIC = "ข่าวเด่นประจำวัน", LIKES = 1200 },
            //    new Dashboard.SocialPostDTO { KEY = "20", BOT_ID = 2, PLATFORM = "FACEBOOK", TOPIC = "รีวิวเกม PUBG Mobile", LIKES = 850 },
            //    new Dashboard.SocialPostDTO { KEY = "21", BOT_ID = 1, PLATFORM = "PANTIP", TOPIC = "รบกวนแนะนำที่เที่ยวชลบุรี", LIKES = 120 }
            //};



            var culture = new CultureInfo("th-TH");

            var botSettings = _context.BotSettings.Select(b => new
            {
                id = b.BotId,
                name = b.BotName,
                platform = b.Platform,
                mode = b.SearchMode,
                target = b.TargetUrl,
                keyword = b.SearchMode,
                status = "ACTIVE",
                // คำนวณจำนวนโพสต์รวมโดยการนับจากตาราง SocialPosts ที่มี BOT_ID ตรงกัน
                posts = _context.SocialPosts.Count(p => p.BotId == b.BotId)
            }).ToList();

            var rawPosts = _context.SocialPosts
                         .Join(
                             _context.BotSettings,
                             post => post.BotId,
                             bot => bot.BotId,
                             (p, b) => new
                             {
                                 p.PostKey,
                                 p.Platform,
                                 p.TopicName,
                                 p.PostDate,
                                 p.AuthorName,
                                 p.PostUrl,
                                 p.EngLike,
                                 p.EngComment,
                                 p.EngShare,
                                 p.ViewCount,
                                 b.SearchMode
                             }
                         )
                         .ToList();

            var socialPosts = rawPosts.Select(p => new Dashboard.SocialPostDTO
            {
                Key = p.PostKey,
                PlatForm = p.Platform,
                Topic = p.TopicName,
                // การจัดการวันที่ใน Memory จะไม่เกิด Error ORA-xxxxx
                Date = p.PostDate != null
                       ? Convert.ToDateTime(p.PostDate).ToString("dd MMM yy", culture)
                       : "-",
                Author = p.AuthorName,
                Url = p.PostUrl,
                // ใช้คำสั่งแปลงค่าที่ปลอดภัย
                Likes = Convert.ToInt32(p.EngLike ?? 0),
                Comments = Convert.ToInt32(p.EngComment ?? 0),
                Shares = Convert.ToInt32(p.EngShare ?? 0),
                Views = Convert.ToInt32(p.ViewCount ?? 0),
                mode = p.SearchMode
            }).ToList();

            var response = new
            {
                BotSettings = botSettings,
                SocialPosts = socialPosts
            };

            return Ok(response);
        }


        [HttpGet("check-url")]
        public async Task<IActionResult> CheckUrl([FromQuery] string url)
        {
            var exists = await _context.SocialPosts.CountAsync(p => p.PostUrl == url) > 0;
            return Ok(new { exists });
        }

        [HttpPost("save-task-schduler")]
        public async Task<IActionResult> CreateMission([FromBody] TaskRequestDTO dto)
        {
            if (dto == null || dto.BotSequence.Count == 0)
                return BadRequest("ข้อมูลไม่ครบถ้วน");

            // ใช้ Transaction เพื่อความชัวร์
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1. บันทึกข้อมูลภารกิจหลักลงตาราง Missions
                var mission = new BotScheduler
                {
                    SchedulerName = dto.MissionName,
                    WorkTimeStart = DateTime.ParseExact(dto.StartDate, "yyyy-MM-dd", CultureInfo.InvariantCulture),
                    WorkTimeEnd = DateTime.ParseExact(dto.EndDate, "yyyy-MM-dd", CultureInfo.InvariantCulture),
                    Exectime = dto.ExecTime
                };

                _context.BotSchedulers.Add(mission);
                await _context.SaveChangesAsync(); // บันทึกเพื่อให้ได้ MissionId มาก่อน

                // 2. บันทึกลำดับบอทลงตาราง MissionSequences
                for (int i = 0; i < dto.BotSequence.Count; i++)
                {
                    var sequence = new BotSchedulerMapping
                    {
                        SchedulerId = mission.SchedulerId,
                        BotId = dto.BotSequence[i],
                        Seq = i + 1 
                    };
                    _context.BotSchedulerMappings.Add(sequence);
                }

                await _context.SaveChangesAsync();

                // 3. ยืนยันการบันทึกทั้งหมด
                await transaction.CommitAsync();

                return Ok(new { message = "สร้างภารกิจและลำดับขั้นตอนสำเร็จ", missionId = mission.SchedulerId });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"เกิดข้อผิดพลาดภายใน: {ex.Message}");
            }
        }


        [HttpGet("get-all-tasks")]
        public async Task<ActionResult<IEnumerable<ScheduleTaskDto>>> GetAllTasks()
        {
            var rawData = await (from s in _context.BotSchedulers
                                 join m in _context.BotSchedulerMappings on s.SchedulerId equals m.SchedulerId
                                 join b in _context.BotSettings on m.BotId equals b.BotId
                                 //where s.IsEnabled == "1"
                                 select new
                                 {
                                     s.SchedulerId,
                                     s.SchedulerName,
                                     s.Exectime,
                                     s.WorkTimeStart,
                                     s.WorkTimeEnd,
                                     s.IsEnabled,
                                     BotName = b.BotName 
                                 }).ToListAsync();


            var result = rawData.GroupBy(x => x.SchedulerId)
                .Select(g => new ScheduleTaskDto
                {
                    Id = g.Key.ToString(),
                    Name = g.First().SchedulerName,
                    Bots = g.Select(x => x.BotName).ToList(), 
                    Time = g.First().Exectime,
                    StartDate = Convert.ToDateTime(g.First().WorkTimeStart).ToString("yyyy-MM-dd"),
                    EndDate = Convert.ToDateTime(g.First().WorkTimeEnd).ToString("yyyy-MM-dd"),
                    IsActive = g.First().IsEnabled == "1",
                    Color = g.First().IsEnabled == "1" ? "bg-indigo-600" : "bg-slate-400"
                }).ToList();

            return Ok(result);
        }

        [HttpGet("get-all-tasks-schedules")]
        public async Task<ActionResult<IEnumerable<BotTask>>> GetSchedules()
        {
            // 1. Join ข้อมูล (เพิ่ม b.BotId เข้ามาใน Anonymous Object)
            var rawData = await (from s in _context.BotSchedulers
                                 join m in _context.BotSchedulerMappings on s.SchedulerId equals m.SchedulerId
                                 join b in _context.BotSettings on m.BotId equals b.BotId
                                 select new
                                 {
                                     s.SchedulerId,
                                     s.SchedulerName,
                                     s.Exectime,
                                     s.IsEnabled,
                                     b.BotId, // <--- ดึงค่า BotId มาจากตาราง BotSettings
                                     b.BotName,
                                     b.SearchMode,
                                     b.TargetUrl,
                                     m.Seq
                                 }).ToListAsync();

            // 2. GroupBy และ Map เข้าสู่ Model
            var result = rawData.GroupBy(x => x.SchedulerId)
                .Select(g => new BotTask
                {
                    Id = g.Key.ToString(),
                    Name = g.First().SchedulerName,
                    StartTime = g.First().Exectime,
                    Status = g.First().IsEnabled == "1" ? "SCHEDULED" : "IDLE",

                    // เรียงลำดับตาม Seq เพื่อให้ขั้นตอนการทำงานถูกต้อง
                    Sequence = g.OrderBy(x => x.Seq)
                        .Select(x => new TaskSequence
                        {
                            // ใช้ BotId เป็น Id เพื่อให้ตรงกับที่ SignalR ส่งมา (progressData.botId)
                            Id = Convert.ToInt16(x.BotId),
                            Name = x.BotName,
                            // เก็บค่า Seq ไว้แสดงผลหรือตรวจสอบลำดับ (index)
                            Seq = Convert.ToInt16(x.Seq),
                            Mode = x.SearchMode ?? "TARGET",
                            Url = x.TargetUrl ?? "https://..."
                        }).ToList()
                }).ToList();

            return Ok(result);
        }



        [HttpPatch("{id}/toggle")]
            public async Task<IActionResult> ToggleStatus(string id)
            {
                // 1. ค้นหาข้อมูลตาม id
                var schedule = await _context.BotSchedulers.Where(x=>x.SchedulerId.ToString() == id).FirstOrDefaultAsync();

                if (schedule == null)
                {
                    return NotFound(new { message = "Schedule not found" });
                }

                // 2. สลับค่าสถานะ (Toggle)
                schedule.IsEnabled = schedule.IsEnabled == "1" ? "0" : "1";

                // 3. บันทึกการเปลี่ยนแปลง
                await _context.SaveChangesAsync();

                return Ok(schedule); // ส่งข้อมูลที่อัปเดตแล้วกลับไป
            }

            [NonAction]
        public static string GetTimeAgo(DateTime dateTime)
        {
            var timeSpan = DateTime.Now - dateTime;

            if (timeSpan <= TimeSpan.FromSeconds(60))
                return $"{timeSpan.Seconds} วินาทีที่แล้ว";

            if (timeSpan <= TimeSpan.FromMinutes(60))
                return $"{timeSpan.Minutes} นาทีที่แล้ว";

            if (timeSpan <= TimeSpan.FromHours(24))
                return $"{timeSpan.Hours} ชั่วโมงที่แล้ว";

            if (timeSpan <= TimeSpan.FromDays(30))
                return $"{timeSpan.Days} วันที่แล้ว";

            if (timeSpan <= TimeSpan.FromDays(365))
                return $"{timeSpan.Days / 30} เดือนที่แล้ว";

            return $"{timeSpan.Days / 365} ปีที่แล้ว";
        }

        [NonAction]
        public string CleanData(string input)
        {
            if (string.IsNullOrEmpty(input)) return string.Empty;

            // 1. เก็บ ก-ฮ, สระ, วรรณยุกต์, A-Z, a-z, 0-9 และ Space
            // 2. ลบ Emoji, สัญลักษณ์แปลกๆ (!@#$%^&*), และอักขระพิเศษ
            string pattern = @"[^ก-๙a-zA-Z0-9\s]";
            string cleaned = Regex.Replace(input, pattern, "");

            // 3. ลดช่องว่างที่ซ้ำซ้อนให้เหลือช่องเดียว
            cleaned = Regex.Replace(cleaned, @"\s+", " ").Trim();

            return cleaned;
        }
    }
}
