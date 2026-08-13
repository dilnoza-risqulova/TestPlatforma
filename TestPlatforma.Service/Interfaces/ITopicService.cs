using TestPlatforma.Service.DTOs.Topics;

namespace TestPlatforma.Service.Interfaces;

public interface ITopicService
{
    Task<TopicDto> CreateAsync(TopicCreateDto dto);
    Task<List<TopicDto>> GetAllAsync();
    Task DeleteAsync(Guid id);
}