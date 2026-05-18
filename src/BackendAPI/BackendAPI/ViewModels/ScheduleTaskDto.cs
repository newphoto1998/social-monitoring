namespace BackendAPI.ViewModels
{
    public class ScheduleTaskDto
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public List<string> Bots { get; set; }
        public string Time { get; set; }
        public string StartDate { get; set; }
        public string EndDate { get; set; }
        public bool IsActive { get; set; }
        public string Color { get; set; }
    }

    public class BotTask
    {
        public string Id { get; set; }
        public string Name { get; set; }
        public string StartTime { get; set; }
        public string Status { get; set; }
        public List<TaskSequence> Sequence { get; set; }
    }

    public class TaskSequence
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Mode { get; set; }
        public string Url { get; set; }

        public int Seq { get; set; }
    }
}
