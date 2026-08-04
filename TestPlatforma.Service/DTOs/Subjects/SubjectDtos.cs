namespace TestPlatforma.Service.DTOs.Subjects;

public record SubjectCreateDto(string Name, string? Description);

public record SubjectUpdateDto(string Name, string? Description);

public record SubjectResultDto(Guid Id, DateTime CreatedAt, DateTime? UpdatedAt, string Name, string? Description, int TestsCount);