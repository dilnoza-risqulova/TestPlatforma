using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Domain.Entities;

public class AuditLog : Auditable
{
    public Guid UserId { get; set; }
    public string Action { get; set; } = null!;
    public string EntityName { get; set; } = null!;
    public string EntityId { get; set; } = null!;
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
}