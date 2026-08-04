namespace TestPlatforma.Service.DTOs.Questions;

public record QuestionCreateDto(string Text, int Points, List<AnswerOptionCreateDto> Options);

public record QuestionUpdateDto(string Text, int Points, List<AnswerOptionUpdateDto> Options);

public record AnswerOptionCreateDto(string Text, bool IsCorrect);

public record AnswerOptionUpdateDto(Guid? Id, string Text, bool IsCorrect);