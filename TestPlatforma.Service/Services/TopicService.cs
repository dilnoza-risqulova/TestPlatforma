using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Topics;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class TopicService : ITopicService
{
    private readonly IRepository<Topic> _topics;

    public TopicService(IRepository<Topic> topics) => _topics = topics;

    public async Task<TopicDto> CreateAsync(TopicCreateDto dto)
    {
        var exists = await _topics.AnyAsync(t => t.Name == dto.Name);
        if (exists) throw new ConflictException("Bu nomdagi mavzu allaqachon mavjud");

        var topic = new Topic { Name = dto.Name };
        await _topics.CreateAsync(topic);
        await _topics.SaveChangesAsync();

        return new TopicDto(topic.Id, topic.Name);
    }

    public async Task<List<TopicDto>> GetAllAsync()
    {
        var topics = await _topics.GetAllAsync();
        return topics.Select(t => new TopicDto(t.Id, t.Name)).ToList();
    }

    public async Task DeleteAsync(Guid id)
    {
        var topic = await _topics.GetByIdAsync(id);
        if (topic is null) throw new NotFoundException("Mavzu topilmadi");

        _topics.Delete(topic);
        await _topics.SaveChangesAsync();
    }
}