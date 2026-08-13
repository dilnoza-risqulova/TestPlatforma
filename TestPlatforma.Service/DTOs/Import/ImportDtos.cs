namespace TestPlatforma.Service.DTOs.Import;

public record ImportQuestionDto(string Text, int Points, List<ImportOptionDto> Options);
public record ImportOptionDto(string Text, bool IsCorrect);
public record ImportRequestDto(List<ImportQuestionDto> Questions);
public record ImportResultDto(int TotalRows, int ImportedCount, int FailedCount, List<string> Errors);