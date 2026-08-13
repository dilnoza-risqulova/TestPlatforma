using Microsoft.EntityFrameworkCore;
using System.Linq.Expressions;
using TestPlatforma.Data.Context;
using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Data.Repositories;

public class Repository<TEntity> : IRepository<TEntity> where TEntity : Auditable
{
    private readonly AppDbContext _context;
    private readonly DbSet<TEntity> _dbSet;

    public Repository(AppDbContext context)
    {
        _context = context;
        _dbSet = context.Set<TEntity>();
    }

    private IQueryable<TEntity> ApplyIncludes(IQueryable<TEntity> query, string[] includes)
    {
        foreach (var include in includes)
            query = query.Include(include);
        return query;
    }

    public async Task<TEntity?> GetByIdAsync(Guid id, params string[] includes)
    {
        var query = ApplyIncludes(_dbSet.AsQueryable(), includes);
        return await query.FirstOrDefaultAsync(e => e.Id == id);
    }

    public async Task<List<TEntity>> GetAllAsync(params string[] includes)
    {
        var query = ApplyIncludes(_dbSet.AsQueryable(), includes);
        return await query.ToListAsync();
    }

    public async Task<List<TEntity>> FindAsync(Expression<Func<TEntity, bool>> predicate, params string[] includes)
    {
        var query = ApplyIncludes(_dbSet.AsQueryable(), includes);
        return await query.Where(predicate).ToListAsync();
    }

    public async Task<bool> AnyAsync(Expression<Func<TEntity, bool>> predicate) =>
        await _dbSet.AnyAsync(predicate);

    public async Task CreateAsync(TEntity entity) => await _dbSet.AddAsync(entity);

    public void Update(TEntity entity) => _dbSet.Update(entity);

    public void Delete(TEntity entity) => _dbSet.Remove(entity);

    public async Task<int> SaveChangesAsync() => await _context.SaveChangesAsync();

    public async Task<(List<TEntity> Items, int TotalCount)> GetPagedAsync(
    int page, int pageSize,
    Expression<Func<TEntity, bool>>? filter = null,
    params string[] includes)
    {
        var query = ApplyIncludes(_dbSet.AsQueryable(), includes);
        if (filter != null) query = query.Where(filter);

        var total = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();

        return (items, total);
    }
}