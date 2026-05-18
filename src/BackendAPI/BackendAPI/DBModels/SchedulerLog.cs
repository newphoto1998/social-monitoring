using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class SchedulerLog
{
    public decimal LogId { get; set; }

    public decimal SchedulerId { get; set; }

    public DateTime? StartTime { get; set; }

    public DateTime? EndTime { get; set; }

    public string? Status { get; set; }

    public string? ErrorMessage { get; set; }

    public virtual ICollection<BotExecutionLog> BotExecutionLogs { get; set; } = new List<BotExecutionLog>();

    public virtual BotScheduler Scheduler { get; set; } = null!;
}
