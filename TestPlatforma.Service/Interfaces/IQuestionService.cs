using TestPlatforma.Service.DTOs.Import;
using TestPlatforma.Service.DTOs.Questions;

namespace TestPlatforma.Service.Interfaces;

public interface IQuestionService
{
    Task AddAsync(Guid testId, QuestionCreateDto dto);
    Task UpdateAsync(Guid id, QuestionUpdateDto dto);
    Task DeleteAsync(Guid id);
    Task<ImportResultDto> ImportAsync(Guid testId, ImportRequestDto dto);
}