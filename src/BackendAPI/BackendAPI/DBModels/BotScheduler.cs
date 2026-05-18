using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotScheduler
{
    public decimal SchedulerId { get; set; }

    public string SchedulerName { get; set; } = null!;

    public string? Exectime { get; set; }

    public DateTime? WorkTimeStart { get; set; }

    public DateTime? WorkTimeEnd { get; set; }

    public string? IsEnabled { get; set; }

    public DateTime? CreatedAt { get; set; }

    public virtual ICollection<BotSchedulerMapping> BotSchedulerMappings { get; set; } = new List<BotSchedulerMapping>();

    public virtual ICollection<SchedulerLog> SchedulerLogs { get; set; } = new List<SchedulerLog>();
}
