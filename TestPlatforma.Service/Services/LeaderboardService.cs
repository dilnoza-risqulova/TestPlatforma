using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Leaderboard;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class LeaderboardService : ILeaderboardService
{
    private readonly IRepository<TestAttempt> _attempts;

    public LeaderboardService(IRepository<TestAttempt> attempts) => _attempts = attempts;

    public async Task<List<LeaderboardEntryDto>> GetTestLeaderboardAsync(Guid testId)
    {
        var attempts = await _attempts.FindAsync(a => a.TestId == testId && a.SubmittedAt > DateTime.MinValue);
        return BuildLeaderboard(attempts);
    }

    public async Task<List<LeaderboardEntryDto>> GetGlobalLeaderboardAsync()
    {
        var attempts = await _attempts.GetAllAsync();
        return BuildLeaderboard(attempts.Where(a => a.SubmittedAt > DateTime.MinValue).ToList());
    }

    private static List<LeaderboardEntryDto> BuildLeaderboard(List<TestAttempt> attempts)
    {
        var bestPerStudent = attempts
            .GroupBy(a => a.StudentName)
            .Select(g => g.OrderByDescending(a => a.Percentage).ThenBy(a => a.DurationSeconds).First())
            .OrderByDescending(a => a.Percentage)
            .ThenBy(a => a.DurationSeconds)
            .ThenBy(a => a.SubmittedAt)
            .Take(50)
            .ToList();

        return bestPerStudent.Select((a, index) => new LeaderboardEntryDto(
            index + 1, a.StudentName, a.Score, a.Percentage, a.DurationSeconds, a.SubmittedAt)).ToList();
    }
}