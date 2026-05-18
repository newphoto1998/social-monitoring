using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotConfig
{
    public decimal BotId { get; set; }

    public string BotName { get; set; } = null!;

    public string Platform { get; set; } = null!;

    public string TargetUrl { get; set; } = null!;

    public string? TargetType { get; set; }

    public string? SearchKeyword { get; set; }

    public DateTime? ScheduleStart { get; set; }

    public DateTime? ScheduleStop { get; set; }

    public DateTime? StopBeforeDate { get; set; }

    public bool? IsActive { get; set; }

    public string? CurrentStatus { get; set; }

    public DateTime? CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public virtual ICollection<SocialPost> SocialPosts { get; set; } = new List<SocialPost>();
}
