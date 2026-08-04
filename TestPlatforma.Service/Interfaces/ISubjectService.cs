using TestPlatforma.Service.DTOs.Subjects;

namespace TestPlatforma.Service.Interfaces;

public interface ISubjectService
{
    Task<SubjectResultDto> CreateAsync(SubjectCreateDto dto);
    Task<List<SubjectResultDto>> GetAllAsync();
    Task<SubjectResultDto> GetByIdAsync(Guid id);
    Task<SubjectResultDto> UpdateAsync(Guid id, SubjectUpdateDto dto);
    Task DeleteAsync(Guid id);
}