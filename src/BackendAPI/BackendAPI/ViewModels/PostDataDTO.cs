namespace BackendAPI.ViewModels
{
    public class PostDataDTO
    {

        public string TopicName { get; set; } = "";
        public string ContentText { get; set; } = "";
        public string AuthorName { get; set; } = "";
        public string PostUrl { get; set; } = "";

        // Engagement รวม
        public long LikeCount { get; set; }
        public long CommentCount { get; set; }
        public long ShareCount { get; set; }
        public long SaveCount { get; set; } // สำหรับ IG/TikTok
        public long ViewCount { get; set; } // สำหรับ TikTok/Reels/Pantip

        public DateTime? PostDate { get; set; }

        public List<MediaItems>? MediaItems { get; set; }

        public List<CommentDTO> Comments { get; set; } = new();



    }

    public class MediaItems
    {
        public string? Type { get; set; }

        public string? Url { get; set; }
    }

    public class BulkPostRequest
    {
        public int BotId { get; set; }
        public string Platform { get; set; } = "";
        public List<PostDataDTO> Posts { get; set; } = new();
    }


    public class CommentDTO
    {
        public string Author { get; set; } = "";
        public string Text { get; set; } = "";
        public string Time { get; set; } = ""; // หรือจะใช้ DateTime ก็ได้ถ้าฝั่ง Python แปลงมาให้แล้ว

        public string Sentiment { get; set; } = "";

        public decimal Sentiment_score { get; set; } = 0.5m;

        public int IsTopComment { get; set; }


    }
}
