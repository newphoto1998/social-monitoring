using Microsoft.EntityFrameworkCore.Query;

namespace BackendAPI.ViewModels
{
    public class SocialPostDto
    {
        public string postKey { get; set; }
        public string Source { get; set; }
        public string Author { get; set; }
        public string Content { get; set; }
        public string Url { get; set; }
        public string Date { get; set; }
        public string FetchedDate { get; set; }
        public int Likes { get; set; }
        public int Shares { get; set; }
        public int CommentsCount { get; set; }
        public int Views { get; set; } // เพิ่ม Views

        public int PerLike { get; set; }

        public int PerComment { get; set; }

        public int PerShared { get; set; }


        public int PerView { get; set; }
        public string Sentiment { get; set; }

        // ข้อมูล Media (Video/Image)
        public string MediaType { get; set; }

        // เก็บรายการ URL ทั้งหมดสำหรับทำ Gallery
        public List<string> MediaUrls { get; set; } = new List<string>();

        // รายการคอมเม้นต์ระดับบน
        public List<TopCommentDto> TopComments { get; set; } = new List<TopCommentDto>();
    }

    public class MediaDto
    {
        public string Type { get; set; } // "video" หรือ "image"
        public string Url { get; set; }
        public string Thumbnail { get; set; }
    }

    public class TopCommentDto
    {
        public int Seq { get; set; }
        public string User { get; set; }
        public string Text { get; set; }
        public string Sentiment { get; set; }
        public string Time { get; set; }
    }

    public class SocialPostWordDto
    {
        public string id { get; set; }
        public string name { get; set; } = string.Empty;
        public int count { get; set; } 
        public string lastUpdate { get; set; } = string.Empty;
        
        public string UpdateDate { get; set;}

        public string color { get; set; }
    }
}
