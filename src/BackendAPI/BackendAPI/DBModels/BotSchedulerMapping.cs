using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotSchedulerMapping
{
    public decimal MappingId { get; set; }

    public decimal BotId { get; set; }

    public decimal SchedulerId { get; set; }

    public decimal? Seq { get; set; }

    public virtual BotSetting Bot { get; set; } = null!;

    public virtual BotScheduler Scheduler { get; set; } = null!;
}
