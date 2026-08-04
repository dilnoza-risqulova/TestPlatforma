using Microsoft.EntityFrameworkCore;
using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;

namespace TestPlatform.Data.Context;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Subject> Subjects => Set<Subject>();
    public DbSet<Test> Tests => Set<Test>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<AnswerOption> AnswerOptions => Set<AnswerOption>();
    public DbSet<TestAttempt> TestAttempts => Set<TestAttempt>();
    public DbSet<StudentAnswer> StudentAnswers => Set<StudentAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Subject
        modelBuilder.Entity<Subject>(e =>
        {
            e.Property(x => x.Name).IsRequired().HasMaxLength(100);
            e.HasIndex(x => x.Name).IsUnique();
            e.Property(x => x.Description).HasMaxLength(500);

            e.HasMany(x => x.Tests)
                .WithOne(x => x.Subject)
                .HasForeignKey(x => x.SubjectId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Test
        modelBuilder.Entity<Test>(e =>
        {
            e.Property(x => x.Title).IsRequired().HasMaxLength(150);
            e.Property(x => x.Description).HasMaxLength(1000);

            e.HasMany(x => x.Questions)
                .WithOne(x => x.Test)
                .HasForeignKey(x => x.TestId)
                .OnDelete(DeleteBehavior.Cascade);

            e.HasMany(x => x.Attempts)
                .WithOne(x => x.Test)
                .HasForeignKey(x => x.TestId)
                .OnDelete(DeleteBehavior.Restrict); // urinish bo'lsa test o'chmasin
        });

        // Question
        modelBuilder.Entity<Question>(e =>
        {
            e.Property(x => x.Text).IsRequired().HasMaxLength(500);

            e.HasMany(x => x.Options)
                .WithOne(x => x.Question)
                .HasForeignKey(x => x.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // AnswerOption
        modelBuilder.Entity<AnswerOption>(e =>
        {
            e.Property(x => x.Text).IsRequired().HasMaxLength(300);
        });

        // TestAttempt
        modelBuilder.Entity<TestAttempt>(e =>
        {
            e.Property(x => x.StudentName).IsRequired().HasMaxLength(100);
            e.Property(x => x.Percentage).HasColumnType("decimal(5,2)");

            e.HasMany(x => x.Answers)
                .WithOne(x => x.TestAttempt)
                .HasForeignKey(x => x.TestAttemptId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // StudentAnswer
        modelBuilder.Entity<StudentAnswer>(e =>
        {
            e.HasIndex(x => new { x.TestAttemptId, x.QuestionId }).IsUnique();
        });

        base.OnModelCreating(modelBuilder);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var entries = ChangeTracker.Entries<Auditable>();

        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = DateTime.UtcNow;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }

        return await base.SaveChangesAsync(cancellationToken);
    }
}