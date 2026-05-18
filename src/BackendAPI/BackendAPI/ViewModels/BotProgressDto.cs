namespace BackendAPI.ViewModels
{
    public class BotProgressDto
    {
        public int BotId { get; set; }
        public string Progress { get; set; }

        public bool IsRunning { get; set; }

        public bool IsSuccess { get; set; }

        public string currentTime { get; set; }
    }
}
