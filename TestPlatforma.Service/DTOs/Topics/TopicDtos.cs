namespace TestPlatforma.Service.DTOs.Topics;

public record TopicCreateDto(string Name);
public record TopicDto(Guid Id, string Name);