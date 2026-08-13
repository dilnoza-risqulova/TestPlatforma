using TestPlatforma.Service.DTOs.Dashboard;

namespace TestPlatforma.Service.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();
    Task<List<TopTestDto>> GetTopTestsAsync();
    Task<List<RecentAttemptDto>> GetRecentAttemptsAsync();
}