using TestPlatforma.Service.DTOs.Questions;

namespace TestPlatforma.Service.Interfaces;

public interface IQuestionService
{
    Task AddAsync(Guid testId, QuestionCreateDto dto);
    Task UpdateAsync(Guid id, QuestionUpdateDto dto);
    Task DeleteAsync(Guid id);
}