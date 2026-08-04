using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using TestPlatform.Data.Context;
using TestPlatforma.Data.IRepositories;
using TestPlatforma.Data.Repositories;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.Service.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddScoped(typeof(IRepository<>), typeof(Repository<>));

builder.Services.AddScoped<ISubjectService, SubjectService>();
builder.Services.AddScoped<ITestService, TestService>();
builder.Services.AddScoped<IQuestionService, QuestionService>();
builder.Services.AddScoped<IAttemptService, AttemptService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.UseMiddleware<TestPlatforma.WebApi.Middlewares.ExceptionHandlingMiddleware>();

app.UseAuthorization();
app.MapControllers();
app.Run();