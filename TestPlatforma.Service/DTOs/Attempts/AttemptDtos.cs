namespace TestPlatforma.Service.DTOs.Attempts;

public record SubmitTestDto(string StudentName, List<SubmittedAnswerDto> Answers);

public record SubmittedAnswerDto(Guid QuestionId, Guid SelectedOptionId);

public record TestResultDto(
    Guid AttemptId,
    string StudentName,
    int Score,
    int MaxScore,
    decimal Percentage,
    int CorrectAnswersCount,
    int TotalQuestions,
    bool IsPassed,
    DateTime SubmittedAt);

public record AttemptDetailsDto(
    Guid AttemptId,
    string StudentName,
    int Score,
    int MaxScore,
    decimal Percentage,
    bool IsPassed,
    DateTime SubmittedAt);