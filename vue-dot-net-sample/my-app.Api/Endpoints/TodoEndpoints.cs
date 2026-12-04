using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using my_app.Api.Data;
using my_app.Api.Dtos;
using my_app.Api.Models;

namespace my_app.Api.Endpoints;

public static class TodoEndpoints
{
    public static IEndpointRouteBuilder MapTodoEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/todos")
            .WithTags("Todos")
            .RequireAuthorization();

        group.MapGet("/", GetAll);
        group.MapGet("/stats", GetStats);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create);
        group.MapPut("/{id:int}", Update);
        group.MapDelete("/{id:int}", Delete);

        return app;
    }

    private static async Task<Ok<PagedResponse<TodoResponse>>> GetAll(
        [AsParameters] TodoQuery query, ClaimsPrincipal user, AppDbContext db, CancellationToken ct)
    {

        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;

        var page = Math.Max(1, query.Page);
        var pageSize = Math.Clamp(query.PageSize, 1, 50);

        var todos = db.Todos.AsNoTracking().Where(t => t.UserId == userId);

        if (query.IsDone is { } isDone)
            todos = todos.Where(t => t.IsDone == isDone);

        if (query.CategoryId is { } categoryId)
            todos = todos.Where(t => t.CategoryId == categoryId);

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim();
            todos = todos.Where(t => t.Title.Contains(term));
        }

        var totalCount = await todos.CountAsync(ct);

        var items = await todos
            .OrderByDescending(t => t.CreatedAt)
            .ThenByDescending(t => t.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TodoResponse(
                t.Id,
                t.Title,
                t.IsDone,
                t.CreatedAt,
                t.Category == null ? null : new CategoryResponse(t.Category.Id, t.Category.Name)))
            .ToListAsync(ct);

        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        return TypedResults.Ok(new PagedResponse<TodoResponse>(items, page, pageSize, totalCount, totalPages));
    }

    private static async Task<Ok<TodoStatsResponse>> GetStats(AppDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;

        var stats = await db.Todos
            .AsNoTracking()
            .Where(t => t.UserId == userId)
            .GroupBy(_ => 1)
            .Select(g => new TodoStatsResponse(
                g.Count(),
                g.Count(t => !t.IsDone),
                g.Count(t => t.IsDone)))
            .FirstOrDefaultAsync(ct);

        return TypedResults.Ok(stats ?? new TodoStatsResponse(0, 0, 0));
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound>> GetById(
        int id, ClaimsPrincipal user, AppDbContext db, CancellationToken ct)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var todo = await db.Todos
            .AsNoTracking()
            .Include(t => t.Category)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, ct);

        return todo is null ? TypedResults.NotFound() : TypedResults.Ok(ToResponse(todo));
    }

    private static async Task<Results<Created<TodoResponse>, ValidationProblem>> Create(
        CreateTodoRequest request, AppDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        Category? category = null;
        if (request.CategoryId is { } categoryId)
        {
            category = await db.Categories.FindAsync([categoryId], ct);
            if (category is null) return CategoryNotFound();
        }

        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var todo = new TodoItem { Title = request.Title.Trim(), Category = category, UserId = userId };
        db.Todos.Add(todo);
        await db.SaveChangesAsync(ct);

        return TypedResults.Created($"/api/todos/{todo.Id}", ToResponse(todo));
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound, ValidationProblem>> Update(
        int id, UpdateTodoRequest request, AppDbContext db, ClaimsPrincipal user, CancellationToken ct)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var todo = await db.Todos.Include(t => t.Category).FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId, ct);
        if (todo is null) return TypedResults.NotFound();

        Category? category = null;
        if (request.CategoryId is { } categoryId)
        {
            category = await db.Categories.FindAsync([categoryId], ct);
            if (category is null) return CategoryNotFound();
        }

        todo.Title = request.Title.Trim();
        todo.IsDone = request.IsDone;
        todo.CategoryId = request.CategoryId;
        todo.Category = category;
        await db.SaveChangesAsync(ct);

        return TypedResults.Ok(ToResponse(todo));
    }

    private static async Task<Results<NoContent, NotFound>> Delete(
        int id, ClaimsPrincipal user, AppDbContext db, CancellationToken ct)
    {
        var userId = user.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var deleted = await db.Todos.Where(t => t.Id == id && t.UserId == userId).ExecuteDeleteAsync(ct);
        return deleted == 0 ? TypedResults.NotFound() : TypedResults.NoContent();
    }

    private static ValidationProblem CategoryNotFound() =>
        TypedResults.ValidationProblem(new Dictionary<string, string[]>
        {
            ["CategoryId"] = ["La categoría no existe."],
        });

    private static TodoResponse ToResponse(TodoItem t) =>
        new(
            t.Id,
            t.Title,
            t.IsDone,
            t.CreatedAt,
            t.Category is null ? null : new CategoryResponse(t.Category.Id, t.Category.Name));
}