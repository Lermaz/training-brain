using System.ComponentModel.DataAnnotations;

namespace my_app.Api.Dtos;

public record CreateCategoryRequest([Required, MaxLength(100)] string Name);
public record UpdateCategoryRequest([Required, MaxLength(100)] string Name);

public record CategoryResponse(int Id, string Name);
public record CategorySummaryResponse(int Id, string Name, int TodoCount);