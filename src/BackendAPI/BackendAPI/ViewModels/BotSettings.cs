using System.Text.Json.Serialization;

namespace BackendAPI.ViewModels
{
    public class BotSettings
    {
        public class BotSettingRequest
        {   
            public string Id { get; set; }
            public string Name { get; set; } = string.Empty;
            public string Platform { get; set; } = string.Empty;
            public string SearchMode { get; set; } = string.Empty; // "Target" หรือ "Keyword"
            public string? TargetUrl { get; set; }
            public string? SearchKeyword { get; set; }
            public string RunTime { get; set; } = "00:00"; // รับค่า "03:03"
            public string Status { get; set; } = "Active"; // "Active" หรือ "Inactive"
            public DateTime? StopBeforeDate { get; set; }

            public int? PostsLimits { get; set; }
        }

        public class BotConfigResponse
        {
            [JsonPropertyName("id")]
            public string Id { get; set; } = string.Empty;

            [JsonPropertyName("name")]
            public string Name { get; set; } = string.Empty;

            [JsonPropertyName("status")]
            public string Status { get; set; } = "Active";

            [JsonPropertyName("runTime")]
            public string RunTime { get; set; } = "00:00";

            [JsonPropertyName("stopBeforeDate")]
            public string StopBeforeDate { get; set; } = string.Empty;

            [JsonPropertyName("platform")]
            public string Platform { get; set; } = string.Empty;

            [JsonPropertyName("targetUrl")]
            public string? TargetUrl { get; set; }

            [JsonPropertyName("searchKeyword")]
            public string? SearchKeyword { get; set; }

            [JsonPropertyName("searchMode")]
            public string SearchMode { get; set; } = "Keyword";

            [JsonPropertyName("postsLimits")]
            public decimal? PostsLimits { get; set; }
        }
    }
}
