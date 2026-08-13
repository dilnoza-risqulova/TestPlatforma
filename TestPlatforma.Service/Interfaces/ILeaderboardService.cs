using TestPlatforma.Service.DTOs.Leaderboard;

namespace TestPlatforma.Service.Interfaces;

public interface ILeaderboardService
{
    Task<List<LeaderboardEntryDto>> GetTestLeaderboardAsync(Guid testId);
    Task<List<LeaderboardEntryDto>> GetGlobalLeaderboardAsync();
}