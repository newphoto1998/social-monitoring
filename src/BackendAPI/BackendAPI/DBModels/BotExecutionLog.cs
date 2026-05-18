using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotExecutionLog
{
    public decimal ExecId { get; set; }

    public decimal LogId { get; set; }

    public decimal BotId { get; set; }

    public string? Status { get; set; }

    public decimal? RecordsCount { get; set; }

    public virtual BotSetting Bot { get; set; } = null!;

    public virtual SchedulerLog Log { get; set; } = null!;
}
