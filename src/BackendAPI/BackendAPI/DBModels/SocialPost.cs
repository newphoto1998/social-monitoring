using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class SocialPost
{
    public string PostKey { get; set; } = null!;

    public decimal? BotId { get; set; }

    public string? Platform { get; set; }

    public string? TopicName { get; set; }

    public DateTime? PostDate { get; set; }

    public string? AuthorName { get; set; }

    public string? ContentText { get; set; }

    public string? PostUrl { get; set; }

    public decimal? EngLike { get; set; }

    public decimal? EngComment { get; set; }

    public decimal? EngShare { get; set; }

    public decimal? EngSave { get; set; }

    public decimal? ViewCount { get; set; }

    public DateTime? ImpDate { get; set; }

    public decimal? PerEngLike { get; set; }

    public decimal? PerEngComment { get; set; }

    public decimal? PerEngShare { get; set; }

    public decimal? PerEngView { get; set; }

    public virtual BotSetting? Bot { get; set; }
}
