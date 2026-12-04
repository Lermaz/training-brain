using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;
using my_app.Api.Data;
using my_app.Api.Dtos;
using my_app.Api.Models;

namespace my_app.Api.Endpoints;

public static class CategoryEndpoints
{
    public static IEndpointRouteBuilder MapCategoryEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/categories").WithTags("Categories");

        group.MapGet("/", GetAll);
        group.MapPost("/", Create);
        group.MapPut("/{id:int}", Update);
        group.MapDelete("/{id:int}", Delete);

        return app;
    }

    private static async Task<Ok<List<CategorySummaryResponse>>> GetAll(
        AppDbContext db, CancellationToken ct)
    {
        var items = await db.Categories
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new CategorySummaryResponse(c.Id, c.Name, c.Todos.Count))
            .ToListAsync(ct);

        return TypedResults.Ok(items);
    }

    private static async Task<Results<Created<CategoryResponse>, ValidationProblem>> Create(
        CreateCategoryRequest request, AppDbContext db, CancellationToken ct)
    {
        var name = request.Name.Trim();
        if (await db.Categories.AnyAsync(c => c.Name == name, ct)) return NameTaken();

        var category = new Category { Name = name };
        db.Categories.Add(category);
        await db.SaveChangesAsync(ct);

        return TypedResults.Created(
            $"/api/categories/{category.Id}",
            new CategoryResponse(category.Id, category.Name));
    }

    private static async Task<Results<Ok<CategoryResponse>, NotFound, ValidationProblem>> Update(
        int id, UpdateCategoryRequest request, AppDbContext db, CancellationToken ct)
    {
        var category = await db.Categories.FindAsync([id], ct);
        if (category is null) return TypedResults.NotFound();

        var name = request.Name.Trim();
        if (await db.Categories.AnyAsync(c => c.Id != id && c.Name == name, ct)) return NameTaken();

        category.Name = name;
        await db.SaveChangesAsync(ct);

        return TypedResults.Ok(new CategoryResponse(category.Id, category.Name));
    }

    private static async Task<Results<NoContent, NotFound>> Delete(
        int id, AppDbContext db, CancellationToken ct)
    {
        var deleted = await db.Categories.Where(c => c.Id == id).ExecuteDeleteAsync(ct);
        return deleted == 0 ? TypedResults.NotFound() : TypedResults.NoContent();
    }

    private static ValidationProblem NameTaken() =>
        TypedResults.ValidationProblem(new Dictionary<string, string[]>
        {
            ["Name"] = ["Ya existe una categoría con ese nombre."],
        });
}