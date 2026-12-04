using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using my_app.Api.Data;
using my_app.Api.Dtos;
using my_app.Api.Models;

namespace my_app.Api.Endpoints;

public static class TodoEndpoints
{
    public static IEndpointRouteBuilder MapTodoEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/todos").WithTags("Todos");

        group.MapGet("/", GetAll);
        group.MapGet("/{id:int}", GetById);
        group.MapPost("/", Create);
        group.MapPut("/{id:int}", Update);
        group.MapDelete("/{id:int}", Delete);

        return app;
    }

    private static async Task<Ok<List<TodoResponse>>> GetAll(AppDbContext db, CancellationToken ct)
    {
        // Con Select, EF genera el LEFT JOIN solo, sin necesidad de Include
        var items = await db.Todos
            .AsNoTracking()
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TodoResponse(
                t.Id,
                t.Title,
                t.IsDone,
                t.CreatedAt,
                t.Category == null ? null : new CategoryResponse(t.Category.Id, t.Category.Name)))
            .ToListAsync(ct);

        return TypedResults.Ok(items);
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound>> GetById(
        int id, AppDbContext db, CancellationToken ct)
    {
        var todo = await db.Todos
            .AsNoTracking()
            .Include(t => t.Category)
            .FirstOrDefaultAsync(t => t.Id == id, ct);

        return todo is null ? TypedResults.NotFound() : TypedResults.Ok(ToResponse(todo));
    }

    private static async Task<Results<Created<TodoResponse>, ValidationProblem>> Create(
        CreateTodoRequest request, AppDbContext db, CancellationToken ct)
    {
        Category? category = null;
        if (request.CategoryId is { } categoryId)
        {
            category = await db.Categories.FindAsync([categoryId], ct);
            if (category is null) return CategoryNotFound();
        }

        var todo = new TodoItem { Title = request.Title.Trim(), Category = category };
        db.Todos.Add(todo);
        await db.SaveChangesAsync(ct);

        return TypedResults.Created($"/api/todos/{todo.Id}", ToResponse(todo));
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound, ValidationProblem>> Update(
        int id, UpdateTodoRequest request, AppDbContext db, CancellationToken ct)
    {
        var todo = await db.Todos.Include(t => t.Category).FirstOrDefaultAsync(t => t.Id == id, ct);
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
        int id, AppDbContext db, CancellationToken ct)
    {
        var deleted = await db.Todos.Where(t => t.Id == id).ExecuteDeleteAsync(ct);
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