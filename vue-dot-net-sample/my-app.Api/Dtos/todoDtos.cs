using System.ComponentModel.DataAnnotations;

namespace my_app.Api.Dtos;

public record CreateTodoRequest([Required, MaxLength(200)] string Title, int? CategoryId = null);

public record UpdateTodoRequest(
    [Required, MaxLength(200)] string Title,
    bool IsDone,
    int? CategoryId = null);

public record TodoResponse(
    int Id,
    string Title,
    bool IsDone,
    DateTime CreatedAt,
    CategoryResponse? Category);

public record TodoQuery(
    int Page = 1,
    int PageSize = 10,
    bool? IsDone = null,
    int? CategoryId = null,
    string? Search = null);