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
        var items = await db.Todos
            .AsNoTracking()
            .OrderByDescending(t => t.CreatedAt)
            .Select(t => new TodoResponse(t.Id, t.Title, t.IsDone, t.CreatedAt))
            .ToListAsync(ct);

        return TypedResults.Ok(items);
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound>> GetById(
        int id, AppDbContext db, CancellationToken ct)
    {
        var todo = await db.Todos.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id, ct);
        return todo is null ? TypedResults.NotFound() : TypedResults.Ok(ToResponse(todo));
    }

    private static async Task<Created<TodoResponse>> Create(
        CreateTodoRequest request, AppDbContext db, CancellationToken ct)
    {
        var todo = new TodoItem { Title = request.Title.Trim() };
        db.Todos.Add(todo);
        await db.SaveChangesAsync(ct);

        return TypedResults.Created($"/api/todos/{todo.Id}", ToResponse(todo));
    }

    private static async Task<Results<Ok<TodoResponse>, NotFound>> Update(
        int id, UpdateTodoRequest request, AppDbContext db, CancellationToken ct)
    {
        var todo = await db.Todos.FindAsync([id], ct);
        if (todo is null) return TypedResults.NotFound();

        todo.Title = request.Title.Trim();
        todo.IsDone = request.IsDone;
        await db.SaveChangesAsync(ct);

        return TypedResults.Ok(ToResponse(todo));
    }

    private static async Task<Results<NoContent, NotFound>> Delete(
        int id, AppDbContext db, CancellationToken ct)
    {
        var deleted = await db.Todos.Where(t => t.Id == id).ExecuteDeleteAsync(ct);
        return deleted == 0 ? TypedResults.NotFound() : TypedResults.NoContent();
    }

    private static TodoResponse ToResponse(TodoItem t) =>
        new(t.Id, t.Title, t.IsDone, t.CreatedAt);
}