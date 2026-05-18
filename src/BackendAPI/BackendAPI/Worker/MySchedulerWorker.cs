using BackendAPI.DBModels;
using Microsoft.EntityFrameworkCore;
using System.Net.Http;

namespace BackendAPI.Worker
{
    public class MySchedulerWorker : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;
        private readonly ILogger<MySchedulerWorker> _logger;
        private readonly IHttpClientFactory _httpClientFactory;

        public MySchedulerWorker(
            IServiceProvider serviceProvider,
            ILogger<MySchedulerWorker> logger,
            IHttpClientFactory httpClientFactory)
        {
            _serviceProvider = serviceProvider;
            _logger = logger;
            _httpClientFactory = httpClientFactory;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Scheduler Worker กำลังเริ่มทำงาน...");

            // ลูปนี้จะรันไปเรื่อยๆ จนกว่าเราจะปิดโปรแกรม
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    using (var scope = _serviceProvider.CreateScope())
                    {
                        var context = scope.ServiceProvider.GetRequiredService<ApplicationContext>();

                        var now = DateTime.Now;
                        var today = DateTime.Today;

                        string currentTimeStr = now.ToString("HH:mm");

                        // ดึง Scheduler ที่ตรงเงื่อนไข
                        var activeSchedulers = await context.BotSchedulers
                            .Where(s => s.IsEnabled == "1" == true
                                     && today >= s.WorkTimeStart.Value.Date 
                                     && today <= s.WorkTimeEnd.Value.Date
                                     && s.Exectime == currentTimeStr)
                                    .ToListAsync();

                        foreach (var scheduler in activeSchedulers)
                        {
                            _logger.LogInformation($"[{now}] กำลังเริ่มรัน: {scheduler.SchedulerName}");

                            await RunBotSequence(scheduler.SchedulerId.ToString(), scope);

                           
                            await context.SaveChangesAsync();
                        }
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError($"Error: {ex.Message}");
                }

                // รอ 1 นาทีเพื่อเช็ครอบถัดไป
                await Task.Delay(TimeSpan.FromMinutes(1), stoppingToken);
            }
        }

        private async Task RunBotSequence(string schedulerId, IServiceScope scope)
        {
            var context = scope.ServiceProvider.GetRequiredService<ApplicationContext>();

            // 1. ดึงบอทที่ผูกกับ Scheduler นี้
            var botsInSequence = await (from m in context.BotSchedulerMappings
                                        join b in context.BotSettings on m.BotId equals b.BotId
                                        where m.SchedulerId.ToString() == schedulerId
                                        orderby m.MappingId
                                        select b).ToListAsync();

            if (botsInSequence == null || !botsInSequence.Any())
            {
                _logger.LogWarning($"Scheduler ID {schedulerId} ไม่พบบอทในรายการ");
                return;
            }

            // 2. ใช้ HttpClient จาก Factory (ตั้ง Timeout นานหน่อยตามที่คุณต้องการ)
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromMinutes(30);

            foreach (var bot in botsInSequence)
            {

                //var executeLog = new BotExecutionLog 
                //{
                //    BotId = bot.BotId,
                //    Status = "Running",
                //    RecordsCount = 0,
                //};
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
                    _logger.LogInformation($"กำลังส่งคำสั่งรัน Bot ID: {bot.BotId}");

                    var response = await client.PostAsJsonAsync("http://localhost:8000/start-scraper", payload);

                    if (response.IsSuccessStatusCode)
                    {
                        _logger.LogInformation($"Bot ID: {bot.BotId} ทำงานสำเร็จ");
                    }
                    else
                    {
                        _logger.LogError($"Bot ID: {bot.BotId} ล้มเหลว (FastAPI Error)");
                        // break; // ปลดคอมเมนต์ถ้าต้องการให้หยุดทั้ง Sequence เมื่อมีตัวใดตัวหนึ่งพัง
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError($"ติดต่อ FastAPI ไม่ได้สำหรับ Bot ID: {bot.BotId}: {ex.Message}");
                    break; // หยุด Pipeline ทันทีถ้า Network มีปัญหา
                }
            }
        }
    }
}
