using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotSetting
{
    public decimal BotId { get; set; }

    public string BotName { get; set; } = null!;

    public string? Platform { get; set; }

    public string? SearchMode { get; set; }

    public string? TargetUrl { get; set; }

    public string? SearchKeyword { get; set; }

    public DateTime? ExpiryDate { get; set; }

    public string? IsActive { get; set; }

    public string? CurrentStatus { get; set; }

    public decimal? PostsLimits { get; set; }

    public DateTime? CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public virtual ICollection<BotExecutionLog> BotExecutionLogs { get; set; } = new List<BotExecutionLog>();

    public virtual ICollection<BotLog> BotLogs { get; set; } = new List<BotLog>();

    public virtual ICollection<BotSchedulerMapping> BotSchedulerMappings { get; set; } = new List<BotSchedulerMapping>();

    public virtual ICollection<SocialPost> SocialPosts { get; set; } = new List<SocialPost>();
}
