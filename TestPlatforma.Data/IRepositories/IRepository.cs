using System.Linq.Expressions;
using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Data.IRepositories;

public interface IRepository<TEntity> where TEntity : Auditable
{
    Task<TEntity?> GetByIdAsync(Guid id, params string[] includes);
    Task<List<TEntity>> GetAllAsync(params string[] includes);
    Task<List<TEntity>> FindAsync(Expression<Func<TEntity, bool>> predicate, params string[] includes);
    Task<bool> AnyAsync(Expression<Func<TEntity, bool>> predicate);
    Task CreateAsync(TEntity entity);
    void Update(TEntity entity);
    void Delete(TEntity entity);
    Task<int> SaveChangesAsync();
    Task<(List<TEntity> Items, int TotalCount)> GetPagedAsync(
    int page, int pageSize,
    System.Linq.Expressions.Expression<Func<TEntity, bool>>? filter = null,
    params string[] includes);
}
