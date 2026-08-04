using TestPlatforma.Domain.Configuration;
using static System.Net.Mime.MediaTypeNames;

namespace TestPlatforma.Domain.Entities;

public class Subject : Auditable
{
    public string Name { get; set; } = null!;
    public string? Description { get; set; }

    public ICollection<Test> Tests { get; set; } = new List<Test>();
}