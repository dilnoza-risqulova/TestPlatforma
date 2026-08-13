namespace TestPlatforma.Service.DTOs.Audit;

public record AuditLogDto(Guid Id, Guid UserId, string Action, string EntityName, string EntityId, string? OldValue, string? NewValue, DateTime CreatedAt);