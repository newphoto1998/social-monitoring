using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace BackendAPI.DBModels;

public partial class ApplicationContext : DbContext
{
    public ApplicationContext()
    {
    }

    public ApplicationContext(DbContextOptions<ApplicationContext> options)
        : base(options)
    {
    }

    public virtual DbSet<BotExecutionLog> BotExecutionLogs { get; set; }

    public virtual DbSet<BotLog> BotLogs { get; set; }

    public virtual DbSet<BotScheduler> BotSchedulers { get; set; }

    public virtual DbSet<BotSchedulerMapping> BotSchedulerMappings { get; set; }

    public virtual DbSet<BotSetting> BotSettings { get; set; }

    public virtual DbSet<PostComment> PostComments { get; set; }

    public virtual DbSet<PostMedium> PostMedia { get; set; }

    public virtual DbSet<SchedulerLog> SchedulerLogs { get; set; }

    public virtual DbSet<SocialPost> SocialPosts { get; set; }

    public virtual DbSet<SocialPostHistory> SocialPostHistories { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
        => optionsBuilder.UseOracle("User Id=sys;Password=1234;Data Source=(DESCRIPTION=(ADDRESS=(PROTOCOL=TCP)(HOST=localhost)(PORT=1521))(CONNECT_DATA=(SID=orcl)));DBA Privilege=SYSDBA;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .HasDefaultSchema("SYS")
            .UseCollation("USING_NLS_COMP");

        modelBuilder.Entity<BotExecutionLog>(entity =>
        {
            entity.HasKey(e => e.ExecId).HasName("SYS_C008420");

            entity.ToTable("BOT_EXECUTION_LOG");

            entity.Property(e => e.ExecId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("EXEC_ID");
            entity.Property(e => e.BotId)
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_ID");
            entity.Property(e => e.LogId)
                .HasColumnType("NUMBER")
                .HasColumnName("LOG_ID");
            entity.Property(e => e.RecordsCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("RECORDS_COUNT");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("STATUS");

            entity.HasOne(d => d.Bot).WithMany(p => p.BotExecutionLogs)
                .HasForeignKey(d => d.BotId)
                .HasConstraintName("FK_EXEC_BOT_SET");

            entity.HasOne(d => d.Log).WithMany(p => p.BotExecutionLogs)
                .HasForeignKey(d => d.LogId)
                .HasConstraintName("FK_EXEC_LOG_SCHED");
        });

        modelBuilder.Entity<BotLog>(entity =>
        {
            entity.HasKey(e => e.BotLogId).HasName("SYS_C008425");

            entity.ToTable("BOT_LOG");

            entity.Property(e => e.BotLogId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_LOG_ID");
            entity.Property(e => e.BotId)
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_ID");
            entity.Property(e => e.LogDate)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnName("LOG_DATE");
            entity.Property(e => e.LogLevel)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasColumnName("LOG_LEVEL");
            entity.Property(e => e.Message)
                .HasColumnType("CLOB")
                .HasColumnName("MESSAGE");

            entity.HasOne(d => d.Bot).WithMany(p => p.BotLogs)
                .HasForeignKey(d => d.BotId)
                .HasConstraintName("FK_BOT_LOG_SET");
        });

        modelBuilder.Entity<BotScheduler>(entity =>
        {
            entity.HasKey(e => e.SchedulerId).HasName("SYS_C008394");

            entity.ToTable("BOT_SCHEDULER");

            entity.Property(e => e.SchedulerId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("SCHEDULER_ID");
            entity.Property(e => e.CreatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP\n")
                .HasColumnName("CREATED_AT");
            entity.Property(e => e.Exectime)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("EXECTIME");
            entity.Property(e => e.IsEnabled)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValueSql("1")
                .HasColumnName("IS_ENABLED");
            entity.Property(e => e.SchedulerName)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("SCHEDULER_NAME");
            entity.Property(e => e.WorkTimeEnd)
                .HasPrecision(6)
                .HasColumnName("WORK_TIME_END");
            entity.Property(e => e.WorkTimeStart)
                .HasPrecision(6)
                .HasColumnName("WORK_TIME_START");
        });

        modelBuilder.Entity<BotSchedulerMapping>(entity =>
        {
            entity.HasKey(e => e.MappingId).HasName("SYS_C008398");

            entity.ToTable("BOT_SCHEDULER_MAPPING");

            entity.HasIndex(e => new { e.BotId, e.SchedulerId }, "UNQ_BOT_SCHED").IsUnique();

            entity.Property(e => e.MappingId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("MAPPING_ID");
            entity.Property(e => e.BotId)
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_ID");
            entity.Property(e => e.SchedulerId)
                .HasColumnType("NUMBER")
                .HasColumnName("SCHEDULER_ID");
            entity.Property(e => e.Seq)
                .HasColumnType("NUMBER")
                .HasColumnName("SEQ");

            entity.HasOne(d => d.Bot).WithMany(p => p.BotSchedulerMappings)
                .HasForeignKey(d => d.BotId)
                .HasConstraintName("FK_MAP_BOT");

            entity.HasOne(d => d.Scheduler).WithMany(p => p.BotSchedulerMappings)
                .HasForeignKey(d => d.SchedulerId)
                .HasConstraintName("FK_MAP_SCHED");
        });

        modelBuilder.Entity<BotSetting>(entity =>
        {
            entity.HasKey(e => e.BotId).HasName("SYS_C008391");

            entity.ToTable("BOT_SETTING");

            entity.Property(e => e.BotId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_ID");
            entity.Property(e => e.BotName)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("BOT_NAME");
            entity.Property(e => e.CreatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnName("CREATED_AT");
            entity.Property(e => e.CurrentStatus)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("CURRENT_STATUS");
            entity.Property(e => e.ExpiryDate)
                .HasColumnType("DATE")
                .HasColumnName("EXPIRY_DATE");
            entity.Property(e => e.IsActive)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasDefaultValueSql("1")
                .HasColumnName("IS_ACTIVE");
            entity.Property(e => e.Platform)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("PLATFORM");
            entity.Property(e => e.PostsLimits)
                .HasDefaultValueSql("100")
                .HasColumnType("NUMBER")
                .HasColumnName("POSTS_LIMITS");
            entity.Property(e => e.SearchKeyword)
                .HasMaxLength(255)
                .IsUnicode(false)
                .HasColumnName("SEARCH_KEYWORD");
            entity.Property(e => e.SearchMode)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("SEARCH_MODE");
            entity.Property(e => e.TargetUrl)
                .HasColumnType("CLOB")
                .HasColumnName("TARGET_URL");
            entity.Property(e => e.UpdatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP\n")
                .HasColumnName("UPDATED_AT");
        });

        modelBuilder.Entity<PostComment>(entity =>
        {
            entity.HasKey(e => e.CommentId).HasName("SYS_C008406");

            entity.ToTable("POST_COMMENTS");

            entity.Property(e => e.CommentId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("COMMENT_ID");
            entity.Property(e => e.AuthorName)
                .HasMaxLength(200)
                .IsUnicode(false)
                .HasColumnName("AUTHOR_NAME");
            entity.Property(e => e.CommentDate)
                .HasPrecision(6)
                .HasColumnName("COMMENT_DATE");
            entity.Property(e => e.CommentText)
                .HasColumnType("CLOB")
                .HasColumnName("COMMENT_TEXT");
            entity.Property(e => e.IsTopComment)
                .HasMaxLength(10)
                .IsUnicode(false)
                .HasDefaultValueSql("0")
                .HasColumnName("IS_TOP_COMMENT");
            entity.Property(e => e.PostKey)
                .HasMaxLength(32)
                .IsUnicode(false)
                .HasColumnName("POST_KEY");
            entity.Property(e => e.Sentiment)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("SENTIMENT");
            entity.Property(e => e.SentimentScore)
                .HasColumnType("NUMBER(5,4)")
                .HasColumnName("SENTIMENT_SCORE");
        });

        modelBuilder.Entity<PostMedium>(entity =>
        {
            entity.HasKey(e => e.MediaId).HasName("SYS_C008411");

            entity.ToTable("POST_MEDIA");

            entity.Property(e => e.MediaId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("MEDIA_ID");
            entity.Property(e => e.MediaType)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("MEDIA_TYPE");
            entity.Property(e => e.MediaUrl)
                .HasColumnType("CLOB")
                .HasColumnName("MEDIA_URL");
            entity.Property(e => e.PostKey)
                .HasMaxLength(32)
                .IsUnicode(false)
                .HasColumnName("POST_KEY");
        });

        modelBuilder.Entity<SchedulerLog>(entity =>
        {
            entity.HasKey(e => e.LogId).HasName("SYS_C008415");

            entity.ToTable("SCHEDULER_LOGS");

            entity.Property(e => e.LogId)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("LOG_ID");
            entity.Property(e => e.EndTime)
                .HasPrecision(6)
                .HasColumnName("END_TIME");
            entity.Property(e => e.ErrorMessage)
                .HasColumnType("CLOB")
                .HasColumnName("ERROR_MESSAGE");
            entity.Property(e => e.SchedulerId)
                .HasColumnType("NUMBER")
                .HasColumnName("SCHEDULER_ID");
            entity.Property(e => e.StartTime)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnName("START_TIME");
            entity.Property(e => e.Status)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("STATUS");

            entity.HasOne(d => d.Scheduler).WithMany(p => p.SchedulerLogs)
                .HasForeignKey(d => d.SchedulerId)
                .HasConstraintName("FK_LOG_SCHED_REF");
        });

        modelBuilder.Entity<SocialPost>(entity =>
        {
            entity.HasKey(e => e.PostKey).HasName("SYS_C008429");

            entity.ToTable("SOCIAL_POST");

            entity.Property(e => e.PostKey)
                .HasMaxLength(32)
                .IsUnicode(false)
                .HasDefaultValueSql("RAWTOHEX(SYS_GUID()) ")
                .HasColumnName("POST_KEY");
            entity.Property(e => e.AuthorName)
                .HasMaxLength(300)
                .IsUnicode(false)
                .HasColumnName("AUTHOR_NAME");
            entity.Property(e => e.BotId)
                .HasColumnType("NUMBER")
                .HasColumnName("BOT_ID");
            entity.Property(e => e.ContentText)
                .IsUnicode(false)
                .HasColumnName("CONTENT_TEXT");
            entity.Property(e => e.EngComment)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("ENG_COMMENT");
            entity.Property(e => e.EngLike)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("ENG_LIKE");
            entity.Property(e => e.EngSave)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("ENG_SAVE");
            entity.Property(e => e.EngShare)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("ENG_SHARE");
            entity.Property(e => e.ImpDate)
                .HasPrecision(6)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnName("IMP_DATE");
            entity.Property(e => e.PerEngComment)
                .HasColumnType("NUMBER")
                .HasColumnName("PER_ENG_COMMENT");
            entity.Property(e => e.PerEngLike)
                .HasColumnType("NUMBER")
                .HasColumnName("PER_ENG_LIKE");
            entity.Property(e => e.PerEngShare)
                .HasColumnType("NUMBER")
                .HasColumnName("PER_ENG_SHARE");
            entity.Property(e => e.PerEngView)
                .HasColumnType("NUMBER")
                .HasColumnName("PER_ENG_VIEW");
            entity.Property(e => e.Platform)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("PLATFORM");
            entity.Property(e => e.PostDate)
                .HasPrecision(6)
                .HasColumnName("POST_DATE");
            entity.Property(e => e.PostUrl)
                .IsUnicode(false)
                .HasColumnName("POST_URL");
            entity.Property(e => e.TopicName)
                .IsUnicode(false)
                .HasColumnName("TOPIC_NAME");
            entity.Property(e => e.ViewCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("VIEW_COUNT");

            entity.HasOne(d => d.Bot).WithMany(p => p.SocialPosts)
                .HasForeignKey(d => d.BotId)
                .HasConstraintName("FK_POST_BOT_SET");
        });

        modelBuilder.Entity<SocialPostHistory>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SYS_C008433");

            entity.ToTable("SOCIAL_POST_HISTORY");

            entity.Property(e => e.Id)
                .ValueGeneratedOnAdd()
                .HasColumnType("NUMBER")
                .HasColumnName("ID");
            entity.Property(e => e.CommentCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("COMMENT_COUNT");
            entity.Property(e => e.LikeCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("LIKE_COUNT");
            entity.Property(e => e.PostKey)
                .HasMaxLength(50)
                .IsUnicode(false)
                .HasColumnName("POST_KEY");
            entity.Property(e => e.RecordDate)
                .HasPrecision(6)
                .HasDefaultValueSql("SYSTIMESTAMP\n")
                .HasColumnName("RECORD_DATE");
            entity.Property(e => e.ShareCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("SHARE_COUNT");
            entity.Property(e => e.ViewCount)
                .HasDefaultValueSql("0")
                .HasColumnType("NUMBER")
                .HasColumnName("VIEW_COUNT");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
