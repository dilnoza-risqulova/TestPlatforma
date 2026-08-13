using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs;
using TestPlatforma.Service.DTOs.Audit;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class AuditLogService : IAuditLogService
{
    private readonly IRepository<AuditLog> _logs;

    public AuditLogService(IRepository<AuditLog> logs) => _logs = logs;

    public async Task LogAsync(Guid userId, string action, string entityName, string entityId, string? oldValue = null, string? newValue = null)
    {
        var log = new AuditLog
        {
            UserId = userId,
            Action = action,
            EntityName = entityName,
            EntityId = entityId,
            OldValue = oldValue,
            NewValue = newValue
        };
        await _logs.CreateAsync(log);
        await _logs.SaveChangesAsync();
    }

    public async Task<PagedResultDto<AuditLogDto>> GetPagedAsync(int page, int pageSize)
    {
        var (items, total) = await _logs.GetPagedAsync(page, pageSize);
        return new PagedResultDto<AuditLogDto>
        {
            Items = items.Select(l => new AuditLogDto(l.Id, l.UserId, l.Action, l.EntityName, l.EntityId, l.OldValue, l.NewValue, l.CreatedAt)).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = total
        };
    }
}