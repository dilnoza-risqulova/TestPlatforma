namespace TestPlatforma.Service.DTOs.Leaderboard;

public record LeaderboardEntryDto(int Rank, string StudentName, int Score, decimal Percentage, int DurationSeconds, DateTime SubmittedAt);