namespace TestPlatforma.Service.DTOs.Profile;

public record ProfileDto(Guid Id, string FullName, string Email, string Role);
public record UpdateProfileDto(string FullName);
public record MyAttemptDto(Guid AttemptId, string TestTitle, int Score, int MaxScore, decimal Percentage, bool IsPassed, DateTime SubmittedAt);

public record AttemptReviewDto(Guid AttemptId, decimal Percentage, bool IsPassed, List<ReviewQuestionDto> Questions);
public record ReviewQuestionDto(string QuestionText, string SelectedOptionText, bool IsCorrect, int EarnedPoints, string? CorrectOptionText);