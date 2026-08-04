using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Subjects;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class SubjectService : ISubjectService
{
    private readonly IRepository<Subject> _repository;

    public SubjectService(IRepository<Subject> repository)
    {
        _repository = repository;
    }

    public async Task<SubjectResultDto> CreateAsync(SubjectCreateDto dto)
    {
        var exists = await _repository.AnyAsync(x => x.Name == dto.Name);
        if (exists)
            throw new ConflictException("Bu nomdagi fan allaqachon mavjud");

        var subject = new Subject
        {
            Name = dto.Name,
            Description = dto.Description
        };

        await _repository.CreateAsync(subject);
        await _repository.SaveChangesAsync();

        return ToDto(subject, 0);
    }

    public async Task<List<SubjectResultDto>> GetAllAsync()
    {
        var subjects = await _repository.GetAllAsync("Tests");
        return subjects.Select(s => ToDto(s, s.Tests.Count)).ToList();
    }

    public async Task<SubjectResultDto> GetByIdAsync(Guid id)
    {
        var subject = await _repository.GetByIdAsync(id, "Tests");
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        return ToDto(subject, subject.Tests.Count);
    }

    public async Task<SubjectResultDto> UpdateAsync(Guid id, SubjectUpdateDto dto)
    {
        var subject = await _repository.GetByIdAsync(id, "Tests");
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        var nameTaken = await _repository.AnyAsync(x => x.Name == dto.Name && x.Id != id);
        if (nameTaken)
            throw new ConflictException("Bu nomdagi fan allaqachon mavjud");

        subject.Name = dto.Name;
        subject.Description = dto.Description;

        _repository.Update(subject);
        await _repository.SaveChangesAsync();

        return ToDto(subject, subject.Tests.Count);
    }

    public async Task DeleteAsync(Guid id)
    {
        var subject = await _repository.GetByIdAsync(id, "Tests");
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        if (subject.Tests.Any())
            throw new ConflictException("Testi mavjud fanni o'chirib bo'lmaydi");

        _repository.Delete(subject);
        await _repository.SaveChangesAsync();
    }

    private static SubjectResultDto ToDto(Subject s, int testsCount) =>
        new(s.Id, s.CreatedAt, s.UpdatedAt, s.Name, s.Description, testsCount);
}