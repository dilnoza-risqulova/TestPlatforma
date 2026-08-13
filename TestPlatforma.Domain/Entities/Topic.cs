using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Domain.Entities;

public class Topic : Auditable
{
    public string Name { get; set; } = null!;
    public ICollection<Test> Tests { get; set; } = new List<Test>();
}