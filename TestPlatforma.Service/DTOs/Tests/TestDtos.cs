namespace TestPlatforma.Service.DTOs.Tests;

public record TestCreateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage);

public record TestUpdateDto(Guid SubjectId, string Title, string? Description, int PassingPercentage);

public record TestListDto(Guid Id, string Title, string SubjectName, int QuestionsCount, bool IsPublished);

public record TestDetailsDto(
    Guid Id,
    string Title,
    string? Description,
    int PassingPercentage,
    bool IsPublished,
    List<QuestionDetailsDto> Questions);

public record StudentTestDto(
    Guid Id,
    string Title,
    string? Description,
    List<QuestionDetailsDto> Questions);

public record QuestionDetailsDto(Guid Id, string Text, int Points, List<AnswerOptionDetailsDto> Options);

public record AnswerOptionDetailsDto(Guid Id, string Text);