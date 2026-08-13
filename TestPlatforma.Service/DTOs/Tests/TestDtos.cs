using TestPlatforma.Domain.Enums;

namespace TestPlatforma.Service.DTOs.Tests;

public record TestCreateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage, int TimeLimitMinutes, int MaxAttemptsPerStudent, DifficultyLevel Difficulty);
public record TestUpdateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage, int TimeLimitMinutes, int MaxAttemptsPerStudent, DifficultyLevel Difficulty);
public record TestListDto(Guid Id, string Title, string SubjectName, int QuestionsCount, bool IsPublished, DifficultyLevel Difficulty);

public record TestDetailsDto(
    Guid Id,
    string Title,
    string? Description,
    int PassingPercentage,
    int TimeLimitMinutes,
    bool IsPublished,
    DifficultyLevel Difficulty,
    List<QuestionDetailsDto> Questions);

public record StudentTestDto(
    Guid Id,
    string Title,
    string? Description,
    int TimeLimitMinutes,
    List<QuestionDetailsDto> Questions);

public record QuestionDetailsDto(Guid Id, string Text, int Points, List<AnswerOptionDetailsDto> Options);

public record AnswerOptionDetailsDto(Guid Id, string Text);