namespace BackendAPI.ViewModels
{
    public class Dashboard
    {
        public class BotSettingDTO
        {
            public int Id { get; set; }
            public string Name { get; set; }
            public string PlatForm { get; set; }
            public string Mode { get; set; }

            public string Target { get; set; }

            public string Keyword { get; set; }

            public string WorkTime { get; set; }

            public string Status { get; set; }

            public string Active { get; set; }
            public int Post { get; set; }
        }

        public class SocialPostDTO
        {
            public string Key { get; set; }
            public string PlatForm { get; set; }
            public string Topic { get; set; }

            public string Date { get; set; }

            public string Author { get; set; }

            public string Url { get; set; }
            public int Likes { get; set; }

            public int Comments { get; set; }

            public int Shares { get; set; }

            public int Views { get; set; }

            public string mode { get; set; }
        }
    }
}
