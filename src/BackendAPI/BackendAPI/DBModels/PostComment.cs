using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class PostComment
{
    public decimal CommentId { get; set; }

    public string PostKey { get; set; } = null!;

    public string? AuthorName { get; set; }

    public string? CommentText { get; set; }

    public string? Sentiment { get; set; }

    public decimal? SentimentScore { get; set; }

    public string? IsTopComment { get; set; }

    public DateTime? CommentDate { get; set; }
}
