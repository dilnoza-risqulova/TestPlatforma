using TestPlatforma.Service.DTOs;
using TestPlatforma.Service.DTOs.Audit;

namespace TestPlatforma.Service.Interfaces;

public interface IAuditLogService
{
    Task LogAsync(Guid userId, string action, string entityName, string entityId, string? oldValue = null, string? newValue = null);
    Task<PagedResultDto<AuditLogDto>> GetPagedAsync(int page, int pageSize);
}