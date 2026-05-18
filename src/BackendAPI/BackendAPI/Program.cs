using BackendAPI.DBModels;
using BackendAPI.Hubs;
using BackendAPI.Worker;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

// 1. ลงทะเบียน DbContext (ดึง Connection String จาก appsettings.json)
builder.Services.AddDbContext<ApplicationContext>(options =>
    options.UseOracle(builder.Configuration.GetConnectionString("OracleConnection")));

// 2. เพิ่ม SignalR
builder.Services.AddSignalR();

// 3. ตั้งค่า CORS (เพื่อให้ Vite React พอร์ต 5173 เข้าถึงได้)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials(); // สำคัญมากสำหรับ SignalR
    });
});




builder.Services.AddControllers();
// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();
builder.Services.AddHostedService<MySchedulerWorker>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();
app.UseCors("AllowReact");
app.MapControllers();

// 4. Map ท่อ SignalR ไปที่ Path "/bothub"
app.MapHub<BotHub>("/bothub");
app.Run();
