using System.Net;
using System.Text.Json;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Middlewares;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;

    public ExceptionHandlingMiddleware(RequestDelegate next) => _next = next;

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            var (status, message) = ex switch
            {
                NotFoundException => (HttpStatusCode.NotFound, ex.Message),
                ValidationException => (HttpStatusCode.BadRequest, ex.Message),
                ConflictException => (HttpStatusCode.Conflict, ex.Message),
                _ => (HttpStatusCode.InternalServerError, "Kutilmagan server xatosi")
            };

            context.Response.ContentType = "application/json";
            context.Response.StatusCode = (int)status;

            var response = new ApiResponse<object>
            {
                StatusCode = (int)status,
                Message = message,
                Data = null
            };
            await context.Response.WriteAsync(JsonSerializer.Serialize(response));
        }
    }
}