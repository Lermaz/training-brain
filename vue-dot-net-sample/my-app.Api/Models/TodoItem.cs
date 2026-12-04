namespace my_app.Api.Models;

public class TodoItem
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public bool IsDone { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? CategoryId { get; set; }
    public Category? Category { get; set; }
    public required string UserId { get; set; }
    public ApplicationUser? User { get; set; }
}