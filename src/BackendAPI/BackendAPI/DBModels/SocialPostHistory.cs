using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class SocialPostHistory
{
    public decimal Id { get; set; }

    public string PostKey { get; set; } = null!;

    public decimal? LikeCount { get; set; }

    public decimal? CommentCount { get; set; }

    public decimal? ShareCount { get; set; }

    public decimal? ViewCount { get; set; }

    public DateTime? RecordDate { get; set; }
}
