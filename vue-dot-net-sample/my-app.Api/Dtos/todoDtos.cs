using System.ComponentModel.DataAnnotations;

namespace my_app.Api.Dtos;

public record CreateTodoRequest([Required, MaxLength(200)] string Title);

public record UpdateTodoRequest([Required, MaxLength(200)] string Title, bool IsDone);

public record TodoResponse(int Id, string Title, bool IsDone, DateTime CreatedAt);