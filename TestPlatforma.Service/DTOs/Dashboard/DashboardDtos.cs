namespace TestPlatforma.Service.DTOs.Dashboard;

public record DashboardSummaryDto(
    int SubjectsCount, int TestsCount, int PublishedTestsCount, int QuestionsCount,
    int AttemptsCount, decimal AveragePercentage, int PassedAttemptsCount, int FailedAttemptsCount);

public record TopTestDto(Guid TestId, string Title, int AttemptsCount, decimal AveragePercentage);
public record RecentAttemptDto(Guid AttemptId, string StudentName, string TestTitle, decimal Percentage, bool IsPassed, DateTime SubmittedAt);