using System;
using System.Collections.Generic;

namespace BackendAPI.DBModels;

public partial class PostMedium
{
    public decimal MediaId { get; set; }

    public string PostKey { get; set; } = null!;

    public string? MediaType { get; set; }

    public string MediaUrl { get; set; } = null!;
}
