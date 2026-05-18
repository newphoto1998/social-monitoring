using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class BotLog
{
    public decimal BotLogId { get; set; }

    public decimal BotId { get; set; }

    public string? LogLevel { get; set; }

    public string? Message { get; set; }

    public DateTime? LogDate { get; set; }

    public virtual BotSetting Bot { get; set; } = null!;
}
