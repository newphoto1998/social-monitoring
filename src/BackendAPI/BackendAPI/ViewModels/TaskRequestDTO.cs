namespace BackendAPI.ViewModels
{
    public class TaskRequestDTO
    {
        public string MissionName { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public string ExecTime { get; set; }
        public List<int> BotSequence { get; set; }

    }
}
